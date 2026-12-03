/*escalado*/
"use strict";

import powerbi from "powerbi-visuals-api";
import { FormattingSettingsService } from "powerbi-visuals-utils-formattingmodel";
import "./../style/visual.less";

import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;
import IVisual = powerbi.extensibility.visual.IVisual;
import IVisualHost = powerbi.extensibility.visual.IVisualHost;
import ISelectionManager = powerbi.extensibility.ISelectionManager;
import ISelectionId = powerbi.visuals.ISelectionId;
import DataView = powerbi.DataView;

import { VisualFormattingSettingsModel } from "./settings";
import { Pronostico } from "./pronostico";
import { descargar, csv } from "./descarga";
import { XLSX } from "./xlsx";
import { CHILE_PATH, LAND_PATHS, REGION_LINES, REGION_LABELS } from "./mapdata";

const OK = "var(--ok)", WARN = "var(--w)", BAD = "var(--bad)";
const mix = (c: string, p: number): string => `color-mix(in srgb, ${c} ${p}%, transparent)`;

interface Row {
    i: number;
    tag: string; modelo: string; componente: string; faena: string; region: string; mineral: string;
    estado: string; tr: number; x: number; y: number; lado: string; ly: number; contrato: boolean;
    sku: string; repuesto: string; equipo: string; panol: number; cd: number; ltp: number; lts: number; ltf: number;
    fecha: Date | null; pedir: Date | null; dias: number; dur: number; nodo: string; atras: boolean; mesIdx: number; total: number;
    id: ISelectionId;
    agId: string;
}

interface Faena { name: string; x: number; y: number; lado: string; ly: number; contrato: boolean; n: number; rows: Row[]; }

interface SenFa { key: string; name: string; fx: { [k: string]: number }; desc: string; }
interface SenS { key: string; nom: string; uni: string; dec: number; val: number; exp: number; st: string; warn: number; bad: number; lim: number; ser: number[]; }
interface SenU { id: number; tag: string; modelo: string; faena: string; region: string; st: string; salud: number; des: number; rul: number; hor: number; f: string; sev: number; faults: SenFa[]; comp: string; mineral: string; tr: number; estB: string; anio: number; x: number; y: number; lado: string; ly: number; s: SenS[]; }
const SEN_CHIP: { [k: string]: string } = { ok: "✓ Normal", warn: "▲ Advertencia", bad: "✖ Alarma" };
const SEN_RANK: { [k: string]: number } = { ok: 0, warn: 1, bad: 2 };

const esc = (s: unknown): string =>
    String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const num = (v: unknown): number => { const n = Number(v); return isFinite(n) ? n : 0; };
const bool = (v: unknown): boolean => v === true || v === 1 || String(v).toLowerCase() === "true";
const toDate = (v: unknown): Date | null => { if (v instanceof Date) return v; if (v === "" || v === null || v === undefined) return null; const d = new Date(String(v)); return isNaN(d.getTime()) ? null : d; };
const f1 = (n: number): string => String(Math.round(n * 10) / 10);

// valor que no es de ningun equipo: pide soltar la seleccion de Base Instalada
const NADIE = "·";

type Mode = "mapa" | "tabla" | "inventario" | "calendario" | "meses" | "programa" | "buscar" | "filtros" | "simctl" | "simabr" | "simcar" | "simavc" | "simpar" | "simanim" | "simall" | "sensores" | "syncrx" | "synctx" | "syncrt" | "synccl" | "pronostico" | "agexp" | "dia" | "eqsku";

export class Visual implements IVisual {
    private host: IVisualHost;
    private target: HTMLElement;
    private root: HTMLElement;
    private selMgr: any;
    private selKeys = new Set<string>();
    private rowCache: Row[] = [];
    private fmtService: FormattingSettingsService;
    private fmt: VisualFormattingSettingsModel;

    private rows: Row[] = [];
    private mode: Mode = "mapa";
    private calMonth: Date | null = null;
    private calSig = "";
    private calSelSig = "";
    private busTimer: number | undefined;
    private fq = "";
    private fFa = "all";
    private fEq = "all";
    private fPr = "all";
    private optFa = new Set<string>();
    private optEq = new Set<string>();
    private optSig = "";
    private sEq = "";
    private sRp = "";
    private sEsc = "A";
    private sChip: number | null = null;
    private eqParts = new Map<string, Set<string>>();
    private sSig = "";
    private pAbr = 100;
    private pCar = 100;
    private aPlay = false;
    private aSpeed = 1;
    private aPct = 0;
    private aTimer: number | undefined;
    private simSpan = 100;
    private senU: SenU[] = [];
    private senSig = "";
    private senSeg = "-";
    private senF = { faena: "all", model: "all", state: "all", q: "", sort: "sev" };
    private senPaused = false;
    private senTimer: number | undefined;
    private senSel = -1;
    private senSigK = "";
    private senSigG = "";
    private senSigM = "";
    private senSeed = 20261201;
    private slEl: HTMLElement | null = null;
    private anEl: HTMLElement | null = null;
    private slDrag = "";
    private slSent = "";
    private iq = "";
    private iEq = "all";
    private iSt = "all";
    private ibody: HTMLElement | null = null;
    private ifoot: HTMLElement | null = null;
    private light = false;
    private builtMode: string = "";

    // estado de la tabla
    private q = "";
    private fMineral = "all";
    private fEstado = "all";
    private tbody: HTMLElement | null = null;
    private foot: HTMLElement | null = null;

    constructor(options: VisualConstructorOptions) {
        this.host = options.host;
        this.target = options.element;
        this.selMgr = this.makeSel();
        this.fmtService = new FormattingSettingsService();
        this.root = document.createElement("div");
        this.root.className = "fls";
        this.target.appendChild(this.root);
    }

    public update(options: VisualUpdateOptions): void {
        const dv: DataView | undefined = options.dataViews && options.dataViews[0];
        this.fmt = this.fmtService.populateFormattingSettingsModel(VisualFormattingSettingsModel, dv);
        const m = String(this.fmt.vistaCard.modo.value.value);
        this.mode = (["tabla", "inventario", "calendario", "meses", "programa", "buscar", "filtros", "simctl", "simabr", "simcar", "simavc", "simpar", "simanim", "simall", "sensores", "syncrx", "synctx", "syncrt", "synccl", "pronostico", "agexp", "dia", "eqsku"].includes(m) ? m : "mapa") as Mode;
        const agMode = ["calendario", "meses", "programa", "buscar", "filtros", "simctl", "simabr", "simcar", "simavc", "simpar", "simanim", "simall", "sensores", "syncrx", "synctx", "syncrt", "synccl", "pronostico", "agexp", "dia", "eqsku"].includes(m);
        if (this.mode === "pronostico") { this.renderPron(dv); return; }
        this.rows = this.parse(dv);
        if (["tabla", "mapa", "inventario", "calendario", "meses", "programa"].includes(this.mode)) {
            const jf: any[] = ((options as any).jsonFilters || []) as any[];
            const ag = this.mode === "calendario" || this.mode === "meses" || this.mode === "programa";
            const col = this.mode === "inventario" ? "SKU" : ag ? "AgendaId" : "Tag";
            const f = jf.find(x => x && x.target && x.target.column === col && x.values);
            const ks = f ? (f.values as any[]).map(v => String(v)) : [];
            this.selKeys = new Set<string>(ks);
        }
        // equipo que viene elegido de otra hoja (solo al abrir esta): la tabla selecciona su fila
        if (this.mode === "tabla" && this.rows.length === 1 && Date.now() - this.born < 8000 && !this.clicked && !this.selKeys.has(this.rows[0].tag)) {
            this.selKeys = new Set<string>([this.rows[0].tag]);
            this.applySelFilter();
            [600, 3500].forEach(ms => window.setTimeout(() => this.verSel(), ms));
        }
        if (this.mode === "tabla" && this.selKeys.size && !this.rows.length) { this.selKeys.clear(); this.applySelFilter(); return; }
        // clic recien hecho mientras la hoja aun recoge el equipo de fuera: manda el clic
        if (this.mode === "tabla" && this.clicked && this.rows.length === 1 && this.rowCache.length > 1 && Date.now() - this.born < 12000 && !this.selKeys.has(this.rows[0].tag)) this.rows = this.rowCache;
        if ((this.mode === "inventario" || this.mode === "tabla") && this.selKeys.size && !this.rows.some(r => this.selKeys.has((r.id as any).getKey()))) { this.selKeys.clear(); this.applySelFilter(); }
        // Agenda: con un equipo en seguimiento, el dia, mes o fila que habia quedado elegido deja de valer
        const agSel = this.mode === "calendario" || this.mode === "meses" || this.mode === "programa", sigue = agSel && this.segOf(dv) !== "-";
        if (agSel && this.selKeys.size && (!this.rows.length || (sigue && !this.rows.some(r => this.selKeys.has((r.id as any).getKey()))))) { this.selKeys.clear(); this.applySelFilter(); }
        if (sigue) { /* se muestran solo sus filas */ } else if (this.selKeys.size === 0) this.rowCache = this.rows; else if (this.rowCache.length > this.rows.length && this.rows.every(r => this.selKeys.has((r.id as any).getKey()))) this.rows = this.rowCache;

        if (this.mode === "synctx") { this.renderSyncTx(options); return; }
        if (this.mode === "synccl") { this.renderSyncCl(options); return; }
        if (this.mode === "syncrt") {
            const cur = this.tagFilter(options);
            if (this.rows.length === 1 && this.rows[0].tag !== cur) this.pushTag(this.rows[0].tag); else if (!this.rows.length && cur) this.pushTag("");
        }
        if (this.mode === "syncrx" || this.mode === "syncrt") { this.renderSyncRx(options); return; }
        if (this.mode === "sensores") { this.renderSen(dv); this.root.classList.toggle("light", this.light); return; }
        if (this.mode === "simall") { const sp = this.rows.length ? this.rows[0].total : 0; if (sp > 0) this.simSpan = sp; this.simEquipo(this.segOf(dv), options); this.renderSimAll(); this.root.classList.toggle("light", this.light); return; }
        if (this.mode === "simpar") { this.renderSimPar(); this.root.classList.toggle("light", this.light); return; }
        if (this.mode === "simanim") { this.simSpan = this.rows.length ? this.rows[0].total : this.simSpan; this.renderSimAnim(); this.root.classList.toggle("light", this.light); return; }
        if (this.mode === "simctl") { this.simRestore(options); this.renderSimCtl(true); this.root.classList.toggle("light", this.light); return; }
        if (this.mode === "simabr" || this.mode === "simcar" || this.mode === "simavc") { this.renderChips(); this.root.classList.toggle("light", this.light); return; }
        if (this.mode === "agexp") { this.renderAgExp(); return; }
        if (this.mode === "dia") { this.renderDia(dv); return; }
        if (this.mode === "eqsku") { this.renderEqSku(); return; }
        if (this.mode === "filtros") { this.renderFiltros(); this.root.classList.toggle("light", this.light); return; }
        if (this.mode === "buscar") { this.renderBuscar(options); this.root.classList.toggle("light", this.light); return; }
        if (!this.rows.length && !agMode) {
            this.builtMode = "";
            this.root.className = "fls";
            this.setHtml(this.root, `<div style="margin:auto;color:var(--mu);font-size:14.4px;text-align:center;padding:16px">Agrega los campos Tag, Modelo, Componente, Faena, Región, Mineral, Estado, TR %, Mapa X/Y/lado/etiqueta Y y Con contrato.</div>`);
            return;
        }
        if (this.mode === "mapa") this.renderMap(); else if (this.mode === "inventario") this.renderInv(); else if (this.mode === "calendario") this.renderCal(); else if (this.mode === "meses") this.renderMeses(); else if (this.mode === "programa") this.renderProg(); else this.renderTable();
        this.root.classList.toggle("light", this.light);
        this.applySelection();
    }

    // Inserta HTML ya escapado sin usar innerHTML (cumple la regla de lint del SDK)
    private setHtml(el: Element, html: string, rows = false): void {
        const src = rows ? '<table><tbody>' + html + '</tbody></table>' : html;
        const doc = new DOMParser().parseFromString('<!doctype html><body>' + src + '</body>', 'text/html');
        const parent: Element = rows ? (doc.body.querySelector('tbody') as Element) : doc.body;
        el.replaceChildren(...Array.from(parent.childNodes).map(nd => document.importNode(nd, true)));
    }

    public getFormattingModel(): powerbi.visuals.FormattingModel {
        return this.fmtService.buildFormattingModel(this.fmt);
    }

    // ---------------------------------------------------------------- datos
    private parse(dv: DataView | undefined): Row[] {
        const t = dv && dv.table;
        if (!t || !t.rows) return [];
        const idx: { [k: string]: number } = {};
        t.columns.forEach((c, i) => { if (c.roles) for (const r of Object.keys(c.roles)) if (c.roles[r]) idx[r] = i; });
        const g = (r: powerbi.DataViewTableRow, k: string): unknown => (idx[k] === undefined ? "" : r[idx[k]]);
        const out: Row[] = t.rows.map((r, i) => ({
            i,
            tag: String(g(r, "tag")), modelo: String(g(r, "modelo")), componente: String(g(r, "componente")),
            faena: String(g(r, "faena")), region: String(g(r, "region")), mineral: String(g(r, "mineral")),
            estado: String(g(r, "estado")), tr: num(g(r, "tr")),
            x: num(g(r, "mapaX")), y: num(g(r, "mapaY")), lado: String(g(r, "mapaLado")), ly: num(g(r, "mapaEtiquetaY")),
            contrato: bool(g(r, "contrato")),
            sku: String(g(r, "sku")), repuesto: String(g(r, "repuesto")), equipo: String(g(r, "equipo")),
            fecha: toDate(g(r, "fecha")), pedir: toDate(g(r, "pedir")), dias: num(g(r, "dias")), dur: num(g(r, "dur")), nodo: String(g(r, "nodo")), atras: num(g(r, "atrasado")) > 0, mesIdx: num(g(r, "mesIdx")), total: num(g(r, "total")),
            panol: num(g(r, "stockPanol")), cd: num(g(r, "stockCD")), ltp: num(g(r, "ltPanol")), lts: num(g(r, "ltCD")), ltf: num(g(r, "ltFab")),
            id: undefined as any, agId: String(g(r, "agId")),
        }));
        this.light = t.rows.length > 0 && String(g(t.rows[0], "tema")).toLowerCase() === "claro";
        out.sort((a, b) => (a.fecha && b.fecha && a.fecha.getTime() !== b.fecha.getTime()) ? a.fecha.getTime() - b.fecha.getTime() : (a.tag || a.sku).localeCompare(b.tag || b.sku));
        out.forEach((r, k) => { r.i = k; const key = r.agId || r.tag || r.sku; r.id = { getKey: () => key } as any; });
        return out;
    }

    // ---------------------------------------------------------------- mapa
    private faenas(): Faena[] {
        const m = new Map<string, Faena>();
        for (const r of this.rows) {
            let f = m.get(r.faena);
            if (!f) { f = { name: r.faena, x: r.x, y: r.y, lado: r.lado, ly: r.ly, contrato: r.contrato, n: 0, rows: [] }; m.set(r.faena, f); }
            f.n++; f.rows.push(r);
        }
        return [...m.values()];
    }

    private renderMap(): void {
        this.builtMode = "mapa";
        this.root.className = "fls fls-map" + (this.light ? " light" : "");
        const fa = this.faenas();
        let s = `<div class="head"><div class="ttl">▣ FILTRO POR FAENA EN CHILE</div><div class="sub">Haga clic en un punto para filtrar la flota (Ctrl para varias)</div></div><div class="stage">`;
        s += `<svg viewBox="0 0 431 732" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg"><rect width="431" height="732" fill="var(--stage)" data-bg="1"/>`;
        [108, 308, 508, 708].forEach((y, i) => { s += `<line x1="0" x2="431" y1="${y}" y2="${y}" stroke="var(--grid)" stroke-width=".8" stroke-dasharray="3 4"/><text x="8" y="${y - 4}" font-size="10.8" fill="var(--mu2)" letter-spacing="1.4" font-weight="600">${[20, 25, 30, 35][i]}°S</text>`; });
        for (const d of LAND_PATHS) s += `<path d="${d}" fill="var(--land)" stroke="var(--grid)" stroke-width="1"/>`;
        s += `<path id="fls-chile" d="${CHILE_PATH}" fill="var(--chile)" stroke="var(--cline)" stroke-width="1.4" stroke-linejoin="round"/>`;
        s += `<clipPath id="fls-clip"><use href="#fls-chile"/></clipPath>`;
        for (const y of REGION_LINES) s += `<line x1="0" x2="431" y1="${y}" y2="${y}" stroke="var(--reg)" stroke-width="1" stroke-dasharray="5 4" stroke-opacity=".6" clip-path="url(#fls-clip)"/>`;
        for (const l of REGION_LABELS) s += `<text x="425" y="${l.y}" text-anchor="end" font-size="9" font-weight="700" fill="var(--reg)" letter-spacing=".5" opacity=".85">${esc(l.t)}</text>`;
        s += `<text x="300" y="70" font-size="10.8" fill="var(--mu2)" letter-spacing="1.5" font-weight="600">BOLIVIA</text><text x="330" y="470" font-size="10.8" fill="var(--mu2)" letter-spacing="1.5" font-weight="600">ARGENTINA</text>`;
        s += `<text transform="translate(22 310) rotate(-90)" font-size="10.8" fill="var(--mu2)" letter-spacing="1.5" font-weight="600">OCÉANO PACÍFICO</text>`;
        for (const f of fa) {
            const R = f.lado === "R";
            const lx = R ? 268 : 112;
            const lead = R ? `M${f1(f.x)} ${f1(f.y)}L250 ${f1(f.ly)}H264` : `M${f1(f.x)} ${f1(f.y)}H114`;
            s += `<g class="faena" data-faena="${esc(f.name)}"><title>${esc(f.name)} · ${f.n} equipos · ${f.contrato ? "con contrato" : "sin contrato"}</title>`;
            s += `<circle cx="${f1(f.x)}" cy="${f1(f.y)}" r="14" fill="transparent"/>`;
            s += `<path d="${lead}" stroke="var(--lead)" stroke-width="1" fill="none"/>`;
            s += `<circle class="dot" cx="${f1(f.x)}" cy="${f1(f.y)}" r="4.8" fill="${f.contrato ? OK : BAD}"/>`;
            s += `<text x="${lx}" y="${f1(f.ly + 3.5)}" text-anchor="${R ? "start" : "end"}">${esc(f.name)} <tspan class="cnt">· ${f.n}</tspan></text></g>`;
        }
        s += `</svg>`;
        s += `<div class="box" style="top:8px"><div class="k">Faena Seleccionada:</div><div class="v" id="fls-selname"></div></div>`;
        const con = fa.length ? Math.round(fa.filter(f => f.contrato).reduce((a, f) => a + f.n, 0) / this.rows.length * 100) : 0;
        s += `<div class="box leg" style="top:58px"><div class="k">Contrato de servicio</div><div><span style="color:${OK}">●</span> Con contrato <b>${con} %</b></div><div><span style="color:${BAD}">●</span> Sin contrato <b>${100 - con} %</b></div><div style="color:var(--mu2)">┄ Límite regional</div></div>`;
        s += `</div>`;
        this.setHtml(this.root, s);

        this.root.onclick = (ev: MouseEvent) => {
            const el = (ev.target as Element).closest(".faena") as HTMLElement | null;
            const multi = ev.ctrlKey || ev.metaKey || ev.shiftKey;
            if (!el) { if (!multi) this.selMgr.clear().then(() => this.applySelection()); return; }
            const f = this.faenas().find(x => x.name === el.getAttribute("data-faena"));
            if (!f) return;
            const ids = f.rows.map(r => r.id);
            const sel = new Set(this.selMgr.getSelectionIds().map((i: ISelectionId) => (i as any).getKey()));
            const all = ids.every(i => sel.has((i as any).getKey()));
            if (all && !multi) { this.selMgr.clear().then(() => this.applySelection()); return; }
            this.dbgSel(ids, multi).then(() => this.applySelection());
        };
    }

    // ---------------------------------------------------------------- tabla
    private renderTable(): void {
        // si se armo con una sola fila (equipo que venia de fuera), rehacer las listas cuando llegue el resto
        if (this.builtMode !== "tabla" || (this.tabN < 2 && this.rows.length > 1)) {
            this.builtMode = "tabla"; this.tabN = this.rows.length;
            this.root.className = "fls fls-tab fls-flo" + (this.light ? " light" : "");
            const minerales = [...new Set(this.rows.map(r => r.mineral))].sort();
            this.setHtml(this.root, `<div class="bar"><input id="fls-q" type="text" placeholder="Buscar por PN, Equipo, Faena, Mineral..." />` +
                `<select id="fls-min"><option value="all">Todos los Minerales</option>${minerales.map(m => `<option>${esc(m)}</option>`).join("")}</select>` +
                `<select id="fls-est"><option value="all">Todos los Estados</option><option>Normal</option><option>Alerta Preventiva</option><option>En Mantención</option></select></div>` +
                `<div class="scroll"><table><colgroup>${[7.5, 18, 22.5, 9, 8.3, 9, 5, 12, 8.7].map(w => `<col style="width:${w}%">`).join("")}</colgroup><thead><tr>${["PN / Tag", "Equipo Modelo", "Componente Principal", "Faena", "Región", "Mineral", "TR", "Estado", "Acción"].map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody id="fls-body"></tbody></table></div>` +
                `<div class="foot" id="fls-foot"></div>`);
            const qEl = this.root.querySelector("#fls-q") as HTMLInputElement;
            const mEl = this.root.querySelector("#fls-min") as HTMLSelectElement;
            const eEl = this.root.querySelector("#fls-est") as HTMLSelectElement;
            qEl.oninput = () => { this.q = qEl.value.toLowerCase(); this.fillTable(); };
            mEl.onchange = () => { this.fMineral = mEl.value; this.fillTable(); };
            eEl.onchange = () => { this.fEstado = eEl.value; this.fillTable(); };
            this.tbody = this.root.querySelector("#fls-body");
            this.foot = this.root.querySelector("#fls-foot");
            this.root.onclick = (ev: MouseEvent) => {
                const tr = (ev.target as Element).closest("tr[data-i]") as HTMLElement | null;
                if (!tr) return;
                const r = this.rows[Number(tr.getAttribute("data-i"))];
                if (!r) return;
                this.clicked = true;
                const multi = ev.ctrlKey || ev.metaKey || ev.shiftKey;
                const sel = this.selMgr.getSelectionIds();
                const key = (r.id as any).getKey();
                const already = sel.length === 1 && (sel[0] as any).getKey() === key;
                if (already && !multi) { this.selMgr.clear().then(() => this.applySelection()); return; }
                this.dbgSel(r.id, multi).then(() => this.applySelection());
            };
        }
        this.fillTable();
    }

    private fillTable(): void {
        if (!this.tbody || !this.foot) return;
        const list = this.rows.filter(r =>
            (this.fMineral === "all" || r.mineral === this.fMineral) &&
            (this.fEstado === "all" || r.estado === this.fEstado) &&
            (!this.q || (r.tag + " " + r.modelo + " " + r.faena + " " + r.region + " " + r.componente + " " + r.mineral).toLowerCase().includes(this.q)));
        const html = list.map(r => {
            const col = r.estado === "Normal" ? OK : r.estado === "Alerta Preventiva" ? WARN : BAD;
            const ico = r.estado === "Normal" ? "✓ " : r.estado === "Alerta Preventiva" ? "▲ " : "✕ ";
            const trc = r.tr < 20 ? BAD : r.tr < 40 ? WARN : OK;
            return `<tr data-i="${r.i}"><td class="tag">${esc(r.tag)}</td><td class="b">${esc(r.modelo)}</td><td>${esc(r.componente)}</td><td class="b">${esc(r.faena)}</td>` +
                `<td class="mono muted">${esc(r.region)}</td><td class="mono">${esc(r.mineral)}</td>` +
                `<td><span class="pill tr" style="color:${trc};border-color:${mix(trc, 40)};background:${mix(trc, 13)}">${r.tr}%</span></td>` +
                `<td><span class="pill" style="color:${col};border-color:${mix(col, 40)};background:${mix(col, 12)}">${ico}${esc(r.estado)}</span></td>` +
                `<td><span class="act"><i>↗ Simular</i><u>✓ Elegido</u></span></td></tr>`;
        }).join("");
        this.setHtml(this.tbody, html, true);
        this.setHtml(this.foot,`<span>Mostrando ${list.length} de ${this.rows.length} equipos en Chile</span><span>País: Chile</span>`);
        this.applySelection();
    }

    // ---------------------------------------------------------------- inventario de repuestos
    private renderInv(): void {
        if (this.builtMode !== "inventario") {
            this.builtMode = "inventario";
            this.root.className = "fls fls-tab fls-inv" + (this.light ? " light" : "");
            const eqs = [...new Set(this.rows.map(r => r.equipo))].sort();
            this.setHtml(this.root,
                `<div class="ihead"><div class="ittl">▤ INVENTARIO CONSOLIDADO DE REPUESTOS</div><div class="bar2">` +
                `<input id="fls-iq" type="text" placeholder="Buscar repuesto, equipo, código..." />` +
                `<select id="fls-ieq"><option value="all">Todos los equipos</option>${eqs.map(e => `<option>${esc(e)}</option>`).join("")}</select>` +
                `<select id="fls-ist"><option value="all">Todo Stock</option><option value="pan">Con stock en pañol</option><option value="sinpan">Sin stock en pañol</option><option value="pedido">Bajo pedido</option></select></div></div>` +
                `<div class="ibanner"><span id="fls-ibn"></span><span class="chip2">Ver todo el catálogo</span></div>` +
                `<div class="scroll"><table><colgroup>${[13, 30, 20, 12, 12, 13].map(w => `<col style="width:${w}%">`).join("")}</colgroup><thead><tr>${["Código Part Number", "Nombre Repuesto / Componente", "Equipo FLS Asociado", "Pañol Local", "CD Santiago", "Lead Time Fábrica"].map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody id="fls-ibody"></tbody></table></div>` +
                `<div class="foot" id="fls-ifoot"></div>`);
            const qEl = this.root.querySelector("#fls-iq") as HTMLInputElement;
            const eEl = this.root.querySelector("#fls-ieq") as HTMLSelectElement;
            const sEl = this.root.querySelector("#fls-ist") as HTMLSelectElement;
            qEl.oninput = () => { this.iq = qEl.value.toLowerCase(); this.fillInv(); };
            eEl.onchange = () => { this.iEq = eEl.value; this.fillInv(); };
            sEl.onchange = () => { this.iSt = sEl.value; this.fillInv(); };
            this.ibody = this.root.querySelector("#fls-ibody");
            this.ifoot = this.root.querySelector("#fls-ifoot");
            this.root.onclick = (ev: MouseEvent) => {
                const tr = (ev.target as Element).closest("tr[data-i]") as HTMLElement | null;
                if (!tr) return;
                const r = this.rows[Number(tr.getAttribute("data-i"))];
                if (!r) return;
                const multi = ev.ctrlKey || ev.metaKey || ev.shiftKey;
                const sel = this.selMgr.getSelectionIds();
                const key = (r.id as any).getKey();
                const already = sel.length === 1 && (sel[0] as any).getKey() === key;
                if (already && !multi) { this.selMgr.clear().then(() => this.applySelection()); return; }
                this.dbgSel(r.id, multi).then(() => this.applySelection());
            };
        }
        this.fillInv();
    }

    private fillInv(): void {
        if (!this.ibody || !this.ifoot) return;
        const list = this.rows.filter(r =>
            (this.iEq === "all" || r.equipo === this.iEq) &&
            (this.iSt === "all" || (this.iSt === "pan" && r.panol > 0) || (this.iSt === "sinpan" && r.panol === 0 && r.cd > 0) || (this.iSt === "pedido" && r.panol === 0 && r.cd === 0)) &&
            (!this.iq || (r.sku + " " + r.repuesto + " " + r.equipo).toLowerCase().includes(this.iq)));
        const html = list.map(r => {
            const cp = r.panol > 0 ? OK : "var(--mu2)";
            const cs = r.cd > 0 ? WARN : "var(--mu2)";
            const pill = (c: string, t: string) => `<span class="pill mono" style="color:${c};border-color:${mix(c, 45)};background:${mix(c, 14)}">${t}</span>`;
            return `<tr data-i="${r.i}"><td class="tag">${esc(r.sku)}</td><td class="b">${esc(r.repuesto)}</td><td class="muted">${esc(r.equipo)}</td>` +
                `<td style="text-align:center">${pill(cp, r.panol > 0 ? `${r.panol} un (${r.ltp}d)` : "0 un")}</td>` +
                `<td style="text-align:center">${pill(cs, r.cd > 0 ? `${r.cd} un (${r.lts}d)` : "0 un")}</td>` +
                `<td class="mono" style="text-align:center">${r.ltf} Días</td></tr>`;
        }).join("");
        this.setHtml(this.ibody, html, true);
        const ibn = this.root.querySelector("#fls-ibn");
        if (ibn) ibn.textContent = "Equipo: " + (this.iEq === "all" ? "Todos los equipos" : this.iEq) + " — repuestos del catálogo asociados";
        this.setHtml(this.ifoot, `<span>Mostrando ${list.length} de ${this.rows.length} SKUs registrados</span><span>Nodos: Pañol Faena &amp; Central FLS Santiago</span>`);
        this.applySelection();
    }

    // ---------------------------------------------------------------- agenda de mantenciones
    private dkey(d: Date): string { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
    private fmtD(d: Date | null): string { return d ? d.toLocaleDateString("es-CL", { day: "2-digit", month: "short", year: "numeric" }).replace(/\./g, "").replace(/ de /g, " ") : ""; }
    private prioCol(p: string): string { return p === "Urgente" ? BAD : p === "Próxima" ? WARN : OK; }
    private selectRows(rs: Row[], multi: boolean): void {
        const sel = this.selMgr.getSelectionIds().map((i: ISelectionId) => (i as any).getKey() as string);
        const ids = rs.map(r => r.id);
        if (!ids.length) { this.selMgr.clear().then(() => this.applySelection()); return; }
        const mine = ids.map(i => (i as any).getKey() as string);
        const same = sel.length === mine.length && mine.every(k => sel.includes(k));
        if (same && !multi) { this.selMgr.clear().then(() => this.applySelection()); return; }
        this.dbgSel(ids, multi).then(() => this.applySelection());
    }

    private renderCal(): void {
        this.builtMode = "calendario";
        this.root.className = "fls fls-cal" + (this.light ? " light" : "");
        const list = this.rows.filter(r => r.fecha);
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const sig = list.length + "|" + (list.length ? this.dkey(list[0].fecha as Date) + this.dkey(list[list.length - 1].fecha as Date) : "");
        if (sig !== this.calSig || !this.calMonth) {
            this.calSig = sig;
            const d0 = list.length ? (list[0].fecha as Date) : today;
            this.calMonth = new Date(d0.getFullYear(), d0.getMonth(), 1);
        }
        const ssig = [...this.selKeys].join(",");
        if (ssig !== this.calSelSig) {
            this.calSelSig = ssig;
            if (this.selKeys.size) {
                const sr = list.filter(r => this.selKeys.has((r.id as any).getKey())).sort((x, y) => (x.fecha as Date).getTime() - (y.fecha as Date).getTime())[0];
                if (sr) this.calMonth = new Date((sr.fecha as Date).getFullYear(), (sr.fecha as Date).getMonth(), 1);
            }
        }
        const first = this.calMonth as Date;
        const byDay = new Map<string, Row[]>();
        list.forEach(r => { const k = this.dkey(r.fecha as Date); const a = byDay.get(k) || []; a.push(r); byDay.set(k, a); });
        const gs = new Date(first); gs.setDate(1 - ((first.getDay() + 6) % 7));
        const tk = this.dkey(today);
        let cells = "";
        for (let i = 0; i < 42; i++) {
            const d = new Date(gs); d.setDate(gs.getDate() + i);
            const k = this.dkey(d), ev = byDay.get(k) || [], inM = d.getMonth() === first.getMonth();
            const chips = ev.slice(0, ev.length > 3 ? 2 : 3).map(e => `<span class="ev" style="color:${this.prioCol(e.estado)};border-color:${this.prioCol(e.estado)};background:${mix(this.prioCol(e.estado), 18)}" title="${esc(e.tag + " · " + e.faena + " · " + e.componente)}">${esc(e.faena.split(" ")[0])} · ${esc(e.tag.replace("FLS-CL-", ""))}</span>`).join("") + (ev.length > 3 ? `<span class="more">+${ev.length - 2} más</span>` : "");
            cells += `<div class="cell${inM ? "" : " out"}${k === tk ? " today" : ""}" data-k="${k}"><div class="ch"><span class="dn">${d.getDate()}</span>${ev.length ? `<span class="cnt">${ev.length}</span>` : ""}</div>${chips}</div>`;
        }
        const title = first.toLocaleDateString("es-CL", { month: "long", year: "numeric" }).replace(/(^|\s)(\p{L})/gu, (_m, a, b) => a + b.toUpperCase());
        this.setHtml(this.root,
            `<div class="chead"><div class="ctitle">${esc(title)}</div><div class="cr"><span class="leg"><i style="background:${BAD}"></i>Urgente (≤ 7 d) <i style="background:${WARN}"></i>Próxima (≤ 30 d) <i style="background:${OK}"></i>Planificada</span>` +
            `<button class="nb" data-nav="-1">‹</button><button class="nb hoy" data-nav="0">Hoy</button><button class="nb" data-nav="1">›</button></div></div>` +
            `<div class="wk">${["LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB", "DOM"].map(x => `<span>${x}</span>`).join("")}</div><div class="cgrid">${cells}</div>`);
        this.root.onclick = (ev: MouseEvent) => {
            const el = ev.target as Element;
            const nb = el.closest("button[data-nav]") as HTMLElement | null;
            if (nb) {
                const n = Number(nb.getAttribute("data-nav"));
                const t0 = new Date(today.getFullYear(), today.getMonth(), 1);
                let m = n === 0 ? t0 : new Date(first.getFullYear(), first.getMonth() + n, 1);
                if (m < t0) m = t0;
                this.calMonth = m; this.renderCal(); this.applySelection(); return;
            }
            const c = el.closest(".cell") as HTMLElement | null;
            if (!c) return;
            this.selectRows(byDay.get(c.getAttribute("data-k") || "") || [], ev.ctrlKey || ev.metaKey || ev.shiftKey);
        };
    }

    private renderMeses(): void {
        this.builtMode = "meses";
        this.root.className = "fls fls-mes" + (this.light ? " light" : "");
        const MS = ["Ene.", "Feb.", "Mar.", "Abr.", "May.", "Jun.", "Jul.", "Ago.", "Sept.", "Oct.", "Nov.", "Dic."];
        const m0 = new Date().getMonth();
        const cnt = Array.from({ length: 12 }, (_v, i) => this.rows.filter(r => r.mesIdx === i).length);
        const mx = Math.max(1, ...cnt);
        const cols = cnt.map((n, i) => `<div class="mcol" data-m="${i}"><div class="track"><div class="stack" style="height:${Math.max(8, n / mx * 100)}%"><span class="mn">${n}</span><i></i></div></div><span class="ml">${MS[(m0 + i) % 12]}</span></div>`).join("");
        this.setHtml(this.root, `<div class="mhead">▥ CARGA DE MANTENCIONES POR MES <span>(clic en un mes para ir al calendario)</span></div><div class="mbars">${cols}</div>`);
        this.root.onclick = (ev: MouseEvent) => {
            const c = (ev.target as Element).closest(".mcol") as HTMLElement | null;
            if (!c) return;
            const i = Number(c.getAttribute("data-m"));
            this.selectRows(this.rows.filter(r => r.mesIdx === i), ev.ctrlKey || ev.metaKey || ev.shiftKey);
        };
    }

    private renderProg(): void {
        if (this.builtMode !== "programa") {
            this.builtMode = "programa";
            this.root.className = "fls fls-tab fls-prog" + (this.light ? " light" : "");
            this.setHtml(this.root,
                `<div class="phead"><div class="ptt">▤ PROGRAMA DE MANTENCIONES</div><div class="pc" id="fls-pc"></div></div>` +
                `<div class="scroll"><table><colgroup>${[10, 12, 20, 22, 7, 9, 10, 10].map(w => `<col style="width:${w}%">`).join("")}</colgroup><thead><tr>${["Fecha", "Faena", "Equipo", "Parte a cambiar", "Duración", "Prioridad", "Repuesto en", "Pedir antes del"].map((h, i) => `<th${i === 4 ? ' style="text-align:right"' : i === 5 ? ' style="text-align:center"' : ""}>${h}</th>`).join("")}</tr></thead><tbody id="fls-pbody"></tbody></table></div>`);
            this.root.onclick = (ev: MouseEvent) => {
                const tr = (ev.target as Element).closest("tr[data-i]") as HTMLElement | null;
                if (!tr) return;
                const r = this.rows[Number(tr.getAttribute("data-i"))];
                if (r) this.selectRows([r], ev.ctrlKey || ev.metaKey || ev.shiftKey);
            };
        }
        const html = this.rows.map(r => {
            const pc = this.prioCol(r.estado);
            return `<tr data-i="${r.i}"><td class="mono b">${esc(this.fmtD(r.fecha))}</td><td>${esc(r.faena)}</td>` +
                `<td class="two"><span class="tag">${esc(r.tag)}</span><br><span class="muted">${esc(r.modelo)}</span></td><td class="b">${esc(r.componente)}</td>` +
                `<td class="mono" style="text-align:right">${r.dur} h</td><td style="text-align:center"><span class="pill" style="color:${pc};border-color:${pc};background:transparent">${esc(r.estado)}</span></td>` +
                `<td class="b">${esc(r.nodo)}</td><td class="mono${r.atras ? " late" : ""}">${r.atras ? "YA" : esc(this.fmtD(r.pedir))}</td></tr>`;
        }).join("");
        const body = this.root.querySelector("#fls-pbody");
        if (body) this.setHtml(body, html || `<tr><td colspan="8" class="muted">No hay mantenciones con estos filtros.</td></tr>`, true);
        const pc = this.root.querySelector("#fls-pc");
        if (pc) pc.textContent = "Mostrando " + this.rows.length + (this.rows.length && this.rows[0].total ? " de " + this.rows[0].total : "") + " mantenciones";
        this.applySelection();
    }

    // ---------------------------------------------------------------- descargas
    private avisoTimer: number | undefined;
    private aviso(t: string): void {
        this.root.querySelectorAll(".fls-msg").forEach(e => e.remove());
        const d = document.createElement("div");
        d.className = "fls-msg"; d.textContent = t; d.setAttribute("role", "status");
        this.root.appendChild(d);
        window.clearTimeout(this.avisoTimer);
        this.avisoTimer = window.setTimeout(() => d.remove(), 8000);
    }
    private async bajar(name: string, data: () => Uint8Array): Promise<void> {
        try { this.aviso(await descargar(this.host, name, data()) ? "Archivo guardado: " + name : "Descarga cancelada."); }
        catch (e) { this.aviso((e as Error).message || "No se pudo exportar."); }
    }
    private iso(d: Date | null): string { return d ? d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") : ""; }

    private hora(d: Date): string { const z = (n: number): string => String(n).padStart(2, "0"); return z(d.getDate()) + "-" + z(d.getMonth() + 1) + "-" + d.getFullYear() + " " + z(d.getHours()) + ":" + z(d.getMinutes()); }

    // botones de la Agenda: exportan las mantenciones con los filtros actuales
    private renderAgExp(): void {
        if (this.builtMode !== "agexp") {
            this.builtMode = "agexp";
            this.setHtml(this.root, `<button type="button" data-a="x">⬇ Exportar a Excel</button><button type="button" data-a="c" title="Archivo de eventos para importar en Outlook o Google Calendar">▦ Calendario para importar (CSV)</button>`);
            this.root.onclick = (ev: MouseEvent) => {
                const b = (ev.target as Element).closest("button[data-a]");
                if (!b) return;
                if (!this.rows.length) { this.aviso("No hay mantenciones con estos filtros."); return; }
                if (b.getAttribute("data-a") === "x") this.bajar("Agenda_mantenciones_FLS_" + this.iso(new Date()) + ".xlsx", () => this.agXls());
                else this.bajar("Agenda_mantenciones_FLS_calendario.csv", () => this.agCal());
            };
        }
        this.root.className = "fls fls-agx" + (this.light ? " light" : "");
    }
    private agXls(): Uint8Array {
        const L = this.rows, lt = (x: Row): number => x.fecha && x.pedir ? Math.round((x.fecha.getTime() - x.pedir.getTime()) / 864e5) : 0;
        const rows: (string | number)[][] = [["Fecha de mantención", "Faena", "PN", "Equipo", "Parte a cambiar", "Duración (h)", "Prioridad", "Días desde hoy", "Repuesto en", "Lead time (d)", "Pedir antes del"]];
        L.forEach(e => rows.push([this.iso(e.fecha), e.faena, e.tag, e.modelo, e.componente, e.dur, e.estado, e.dias, e.nodo, lt(e), e.atras ? "YA" : this.iso(e.pedir)]));
        const m: { [k: string]: [number, number] } = {};
        L.forEach(e => { const k = this.iso(e.fecha).slice(0, 7); m[k] = m[k] || [0, 0]; m[k][0]++; m[k][1] += e.dur; });
        const res: (string | number)[][] = [["Mes", "Mantenciones", "Horas estimadas"], ...Object.keys(m).sort().map(k => [k, m[k][0], m[k][1]])];
        return XLSX.libro([["Agenda", rows, [18, 16, 13, 30, 40, 12, 12, 14, 14, 12, 16]], ["Resumen por mes", res, [12, 14, 16]]]);
    }
    // Power BI no permite guardar .ics: se entrega el CSV de eventos que importan Outlook y Google Calendar (encabezados en inglés, separado por comas)
    private agCal(): Uint8Array {
        const rows: (string | number)[][] = [["Subject", "Start Date", "End Date", "All Day Event", "Location", "Description"]];
        this.rows.forEach(e => rows.push(["Mantención: " + e.componente + " · " + e.tag, this.iso(e.fecha), this.iso(e.fecha), "True", e.faena,
            [e.modelo, "Prioridad: " + e.estado, "Duración estimada: " + e.dur + " h", "Repuesto en: " + e.nodo, "Pedir antes del: " + (e.atras ? "YA" : this.fmtD(e.pedir))].join(" | ")]));
        return csv(rows, ",");
    }

    private senExport(u?: SenU): void {
        const n = (v: number, d: number): string => v.toFixed(d).replace(".", ","), ST: { [k: string]: string } = { ok: "Normal", warn: "Advertencia", bad: "Alarma" }, now = Date.now();
        if (u) {
            const len = Math.max(...u.s.map(s => s.ser.length)), rows: (string | number)[][] = [["minuto", "fecha_hora_simulada", ...u.s.flatMap(s => [s.nom + " real (" + s.uni + ")", s.nom + " esperado (" + s.uni + ")"])]];
            for (let i = 0; i < len; i++) rows.push([i - len + 1, this.hora(new Date(now - (len - 1 - i) * 60000)), ...u.s.flatMap(s => { const v = s.ser[i - len + s.ser.length]; return [v === undefined ? "" : n(v, s.dec), n(s.exp, s.dec)]; })]);
            this.bajar("sensores_" + u.tag + ".csv", () => csv(rows));
            return;
        }
        const k = Math.max(...this.senU.map(x => x.s.length)), rows: (string | number)[][] = [["tag", "modelo", "faena", "region", "estado", "salud_pts", "desgaste_pct", "vida_restante_h", "horas_operadas", "falla_activa"]];
        for (let i = 1; i <= k; i++) rows[0].push("sensor_" + i, "valor_" + i, "estado_" + i);
        this.senU.forEach(x => {
            const fa = x.f ? x.faults.find(a => a.key === x.f) : undefined;
            rows.push([x.tag, x.modelo, x.faena, x.region, ST[x.st] || x.st, n(x.salud, 0), n(x.des, 1), x.rul >= 1e4 ? ">10000" : n(x.rul, 0), Math.round(x.hor), fa ? fa.name : "", ...x.s.flatMap(s => [s.nom + " (" + s.uni + ")", n(s.val, s.dec), ST[s.st] || s.st])]);
        });
        this.bajar("flota_sensores_" + this.iso(new Date()) + ".csv", () => csv(rows));
    }

    // ---------------------------------------------------------------- simulador: controles
    private basicF(table: string, column: string, v: string | number): any {
        return { $schema: "ht" + "tp://powerbi.com/product/schema#basic", target: { table, column }, filterType: 1, operator: "In", values: [v] };
    }
    private pushFilters(fl: any[]): void {
        this.host.applyJsonFilter(null as any, "general", "filter", 1 as any);
        if (fl.length) this.host.applyJsonFilter(fl as any, "general", "filter", 0 as any);
    }

    private renderSimCtl(fromData = false): void {
        // si lo elegido ya no esta en los datos, lo quito un filtro de fuera (equipo seguido): tomar el nuevo
        let ext = false;
        if (fromData && this.sEq && !this.rows.some(r => r.equipo === this.sEq && r.repuesto === this.sRp)) { ext = true; this.sEq = ""; this.sRp = ""; this.sSig = ""; this.eqParts = new Map(); }
        else if (fromData && this.rows.length > 1) this.eqParts = new Map();
        this.rows.forEach(r => { const s = this.eqParts.get(r.equipo) || new Set<string>(); s.add(r.repuesto); this.eqParts.set(r.equipo, s); });
        const eqs = [...this.eqParts.keys()];
        if (!this.sEq && eqs.length) { ext = true; this.sEq = eqs[0]; this.sRp = [...(this.eqParts.get(eqs[0]) as Set<string>)].sort()[0]; }
        if (ext) this.simApply();
        const sig = eqs.join("|") + "#" + this.sEq + "#" + this.sRp + "#" + this.sEsc + "#" + this.light;
        if (sig === this.sSig && this.builtMode === "simctl") return;
        this.sSig = sig;
        this.builtMode = "simctl";
        this.root.className = "fls fls-sim" + (this.light ? " light" : "");
        const parts = [...((this.eqParts.get(this.sEq) as Set<string>) || new Set<string>())].sort();
        const EC: Array<[string, string, string]> = [["A", "A (Pañol Local)", "ok"], ["B", "B (CD Santiago)", "w"], ["C", "C (Sin Stock / Fábrica)", "bad"]];
        this.setHtml(this.root,
            `<span class="lb"><i>▮</i> EQUIPO:</span><span class="sel"><select id="fls-seq">${eqs.map(e => `<option${e === this.sEq ? " selected" : ""}>${esc(e)}</option>`).join("")}</select></span>` +
            `<span class="lb"><i>⚙</i> REPUESTO:</span><span class="sel wide"><select id="fls-srp">${parts.map(p => `<option${p === this.sRp ? " selected" : ""}>${esc(p)}</option>`).join("")}</select></span>` +
            `<span class="sp"></span><span class="lb mu">Escenario Stock:</span>` +
            EC.map(([k, t, c]) => `<button class="ech${k === this.sEsc ? " on" : ""}" data-e="${k}" style="--ec:var(--${c})">${t}</button>`).join(""));
        (this.root.querySelector("#fls-seq") as HTMLSelectElement).onchange = (ev: Event) => {
            this.sEq = (ev.target as HTMLSelectElement).value;
            this.sRp = [...((this.eqParts.get(this.sEq) as Set<string>) || new Set<string>())].sort()[0] || "";
            this.sSig = ""; this.simApply(); this.renderSimCtl();
        };
        (this.root.querySelector("#fls-srp") as HTMLSelectElement).onchange = (ev: Event) => { this.sRp = (ev.target as HTMLSelectElement).value; this.simApply(); };
        this.root.onclick = (ev: MouseEvent) => {
            const b = (ev.target as Element).closest("button[data-e]") as HTMLElement | null;
            if (!b) return;
            this.sEsc = b.getAttribute("data-e") || "A"; this.sSig = ""; this.simApply(); this.renderSimCtl();
        };
    }

    // al volver a la hoja: lo que ya estaba filtrado es lo elegido
    private simRestore(options: VisualUpdateOptions): void {
        if (this.sEq) return;
        const jf: any[] = ((options as any).jsonFilters || []) as any[], v = (c: string): string => { const f = jf.find(x => x && x.target && x.target.column === c && x.values && x.values.length === 1); return f ? String(f.values[0]) : ""; };
        const e = v("Equipo"), p = v("RepuestoBase");
        if (e && this.rows.some(r => r.equipo === e && r.repuesto === p)) { this.sEq = e; this.sRp = p; this.sEsc = v("Escenario").charAt(0) || "A"; }
    }

    private simApply(): void {
        const fl: any[] = [];
        if (this.sEq) fl.push(this.basicF("DimEquipo", "Equipo", this.sEq));
        if (this.sRp) fl.push(this.basicF("DimRepuesto", "RepuestoBase", this.sRp));
        const E: { [k: string]: string } = { A: "A (Pañol Local)", B: "B (CD Santiago)", C: "C (Sin Stock / Fábrica)" };
        if (this.sEsc !== "A") fl.push(this.basicF("SimEscenario", "Escenario", E[this.sEsc]));
        this.pushFilters(fl);
    }

    private renderChips(): void {
        const C: { [k: string]: { t: string; c: string; v: number[]; d: number } } = {
            simabr: { t: "SimAbrasion", c: "Abrasividad", v: Array.from({ length: 15 }, (_x, i) => 80 + i * 10), d: 100 },
            simcar: { t: "SimCarga", c: "Carga", v: Array.from({ length: 15 }, (_x, i) => 70 + i * 5), d: 100 },
            simavc: { t: "SimAvance", c: "Avance", v: Array.from({ length: 11 }, (_x, i) => i * 10), d: 0 },
        };
        const cfg = C[this.mode];
        const cur = this.sChip === null ? cfg.d : this.sChip;
        this.builtMode = this.mode;
        this.root.className = "fls fls-chips" + (this.light ? " light" : "");
        this.setHtml(this.root, cfg.v.map(v => `<button class="chp${v === cur ? " on" : ""}" data-v="${v}">${v} %</button>`).join(""));
        this.root.onclick = (ev: MouseEvent) => {
            const b = (ev.target as Element).closest("button[data-v]") as HTMLElement | null;
            if (!b) return;
            const v = Number(b.getAttribute("data-v"));
            this.sChip = v === cfg.d ? null : v;
            this.pushFilters(this.sChip === null ? [] : [this.basicF(cfg.t, cfg.c, v)]);
            this.renderChips();
        };
    }

    // ---------------------------------------------------------------- simulador: deslizadores y animacion
    private renderSimPar(): void {
        this.builtMode = "simpar";
        this.root.className = "fls fls-par" + (this.light ? " light" : "");
        this.setHtml(this.root, `<input type="range" id="fls-pa" min="80" max="220" step="10" value="${this.pAbr}" /><input type="range" id="fls-pc" min="70" max="140" step="5" value="${this.pCar}" />`);
        const a = this.root.querySelector("#fls-pa") as HTMLInputElement;
        const c = this.root.querySelector("#fls-pc") as HTMLInputElement;
        const go = () => {
            this.pAbr = Number(a.value); this.pCar = Number(c.value);
            const fl: any[] = [];
            if (this.pAbr !== 100) fl.push(this.basicF("SimAbrasion", "Abrasividad", this.pAbr));
            if (this.pCar !== 100) fl.push(this.basicF("SimCarga", "Carga", this.pCar));
            this.pushFilters(fl);
        };
        a.onchange = go; c.onchange = go;
    }

    private animFilter(): void {
        if (this.mode === "simall") { this.host.applyJsonFilter([this.basicF("SimAvance", "Avance", Math.round(this.aPct))] as any, "general", "filter", 0 as any); return; }
        this.pushFilters(this.aPct > 0 ? [this.basicF("SimAvance", "Avance", Math.round(this.aPct))] : []);
    }

    private animStop(): void {
        this.aPlay = false;
        window.clearInterval(this.aTimer);
    }

    private renderSimAnim(): void {
        this.builtMode = "simanim";
        this.root.className = "fls fls-anim" + (this.light ? " light" : "");
        const sp = [0.7, 1, 5, 10];
        this.setHtml(this.root,
            `<button class="play" data-a="play"><span class="fill" style="width:${this.aPct}%"></span><span class="pt">${this.aPlay ? "❚❚ PAUSAR ANIMACIÓN" : "▶ INICIAR ANIMACIÓN"}</span></button>` +
            `<button class="plus" data-a="plus">⏭ +10d</button>` +
            `<div class="spd"><span>Velocidad:</span><span class="chs">${sp.map(v => `<button class="sc${v === this.aSpeed ? " on" : ""}" data-s="${v}">${v}x</button>`).join("")}</span></div>`);
        this.root.onclick = (ev: MouseEvent) => {
            const el = ev.target as Element;
            const s = el.closest("button[data-s]") as HTMLElement | null;
            if (s) { this.aSpeed = Number(s.getAttribute("data-s")); this.renderSimAnim(); return; }
            const b = el.closest("button[data-a]") as HTMLElement | null;
            if (!b) return;
            if (b.getAttribute("data-a") === "plus") {
                this.animStop();
                this.aPct = Math.min(100, this.aPct + (10 / Math.max(1, this.simSpan)) * 100);
                this.animFilter(); this.renderSimAnim(); return;
            }
            if (this.aPlay) { this.animStop(); this.renderSimAnim(); return; }
            if (this.aPct >= 100) this.aPct = 0;
            this.aPlay = true;
            this.aTimer = window.setInterval(() => {
                this.aPct = Math.min(100, this.aPct + Math.max(1, Math.round(this.aSpeed * 2)));
                if (this.aPct >= 100) this.animStop();
                this.animFilter(); this.renderSimAnim();
            }, 280);
            this.renderSimAnim();
        };
    }

    // ---------------------------------------------------------------- simulador: deslizadores + animacion (un solo visual)
    private simKey = "";
    private aWait = 0;
    private aLast = 0;
    // otro equipo o repuesto (o la hoja recien abierta): la simulacion parte de 0
    private simEquipo(key: string, options: VisualUpdateOptions): void {
        this.aWait = 0;
        if (key === "-" || key === this.simKey) return;
        const jf: any[] = ((options as any).jsonFilters || []) as any[], v = (c: string): number | undefined => { const f = jf.find(x => x && x.target && x.target.column === c && x.values && x.values.length === 1); return f ? Number(f.values[0]) : undefined; };
        if (!this.simKey) { this.pAbr = v("Abrasividad") || this.pAbr; this.pCar = v("Carga") || this.pCar; this.slSent = this.pAbr + "|" + this.pCar; }
        this.simKey = key;
        const quedo = this.aPct > 0 || (v("Avance") || 0) > 0;
        this.animStop();
        this.aPct = 0;
        if (quedo) this.animFilter();
    }

    private renderSimAll(): void {
        if (this.builtMode !== "simall") {
            this.builtMode = "simall";
            this.root.className = "fls fls-all" + (this.light ? " light" : "");
            this.setHtml(this.root,
                `<div class="sl"><div class="rs a" data-k="a" tabindex="0"><div class="tk"></div><div class="th"></div></div><div class="rs c" data-k="c" tabindex="0"><div class="tk"></div><div class="th"></div></div></div><div class="an"></div>`);
            this.slEl = this.root.querySelector(".sl") as HTMLElement;
            this.anEl = this.root.querySelector(".an") as HTMLElement;
            this.bindSliders();
            (this.anEl as HTMLElement).onclick = (ev: MouseEvent) => this.animClick(ev);
        }
        this.placeSliders();
        this.refreshAnim();
    }

    private slCfg(k: string): { min: number; max: number; step: number } {
        return k === "a" ? { min: 80, max: 220, step: 10 } : { min: 70, max: 140, step: 5 };
    }

    private placeSliders(): void {
        if (!this.slEl) return;
        this.slEl.querySelectorAll(".rs").forEach(el => {
            const k = el.getAttribute("data-k") as string;
            const c = this.slCfg(k);
            const v = k === "a" ? this.pAbr : this.pCar;
            const p = (v - c.min) / (c.max - c.min);
            (el.querySelector(".th") as HTMLElement).style.left = "calc(9px + (100% - 18px) * " + p + ")";
        });
    }

    private commitSliders(): void {
        const sig = this.pAbr + "|" + this.pCar;
        if (sig === this.slSent) return;
        this.slSent = sig;
        this.host.applyJsonFilter([this.basicF("SimAbrasion", "Abrasividad", this.pAbr), this.basicF("SimCarga", "Carga", this.pCar)] as any, "general", "filter", 0 as any);
    }

    private bindSliders(): void {
        (this.slEl as HTMLElement).querySelectorAll(".rs").forEach(node => {
            const el = node as HTMLElement;
            const k = el.getAttribute("data-k") as string;
            const c = this.slCfg(k);
            const setV = (v: number) => {
                const q = Math.min(c.max, Math.max(c.min, Math.round((v - c.min) / c.step) * c.step + c.min));
                if (k === "a") this.pAbr = q; else this.pCar = q;
                this.placeSliders();
            };
            const fromEv = (ev: PointerEvent) => {
                const r = el.getBoundingClientRect();
                const s = el.offsetWidth ? r.width / el.offsetWidth : 1;
                const p = Math.min(1, Math.max(0, (ev.clientX - r.left - 9 * s) / Math.max(1, r.width - 18 * s)));
                setV(c.min + p * (c.max - c.min));
            };
            el.addEventListener("pointerdown", (ev: PointerEvent) => {
                this.slDrag = k;
                try { el.setPointerCapture(ev.pointerId); } catch (e) { /* sin captura */ }
                el.classList.add("drag");
                fromEv(ev);
            });
            el.addEventListener("pointermove", (ev: PointerEvent) => { if (this.slDrag === k) fromEv(ev); });
            const end = () => {
                if (this.slDrag !== k) return;
                this.slDrag = "";
                el.classList.remove("drag");
                this.commitSliders();
            };
            el.addEventListener("pointerup", end);
            el.addEventListener("pointercancel", end);
            el.addEventListener("keydown", (ev: KeyboardEvent) => {
                const d = ev.key === "ArrowRight" || ev.key === "ArrowUp" ? 1 : ev.key === "ArrowLeft" || ev.key === "ArrowDown" ? -1 : 0;
                if (!d) return;
                ev.preventDefault();
                setV((k === "a" ? this.pAbr : this.pCar) + d * c.step);
                this.commitSliders();
            });
        });
    }

    private refreshAnim(): void {
        if (!this.anEl) return;
        const sp = [0.7, 1, 5, 10];
        this.setHtml(this.anEl,
            `<button class="play" data-a="play"><span class="fill" style="width:${this.aPct}%"></span><span class="pt">${this.aPlay ? "❚❚ PAUSAR ANIMACIÓN" : "▶ INICIAR ANIMACIÓN"}</span></button>` +
            `<button class="plus" data-a="plus">⏭ +10d</button>` +
            `<div class="spd"><span>Velocidad:</span><span class="chs">${sp.map(v => `<button class="sc${v === this.aSpeed ? " on" : ""}" data-s="${v}">${v}x</button>`).join("")}</span></div>`);
    }

    private animClick(ev: MouseEvent): void {
        const el = ev.target as Element;
        const s = el.closest("button[data-s]") as HTMLElement | null;
        if (s) { this.aSpeed = Number(s.getAttribute("data-s")); this.refreshAnim(); return; }
        const b = el.closest("button[data-a]") as HTMLElement | null;
        if (!b) return;
        if (b.getAttribute("data-a") === "plus") {
            this.animStop();
            this.aPct = Math.min(100, this.aPct + (10 / Math.max(1, this.simSpan)) * 100);
            this.animFilter(); this.refreshAnim(); return;
        }
        if (this.aPlay) { this.animStop(); this.refreshAnim(); return; }
        if (this.aPct >= 100) this.aPct = 0;
        this.aPlay = true;
        this.aLast = Date.now(); this.aWait = 0;
        this.aTimer = window.setInterval(() => {
            // no mandar otro cuadro mientras Power BI dibuja el anterior (se acumulaban y la animacion se frenaba)
            const now = Date.now();
            if (this.aWait && now - this.aWait < 1500) return;
            const dt = Math.min(4, (now - this.aLast) / 420);
            this.aLast = now; this.aWait = now;
            this.aPct = Math.min(100, this.aPct + Math.max(1, Math.round(this.aSpeed * 3 * dt)));
            if (this.aPct >= 100) this.animStop();
            this.animFilter(); this.refreshAnim();
        }, 420);
        this.refreshAnim();
    }

    // ---------------------------------------------------------------- dashboard de sensores (flota)
    private parseSen(dv: DataView | undefined): SenU[] {
        const t = dv && dv.table;
        if (!t || !t.rows) return [];
        const idx: { [k: string]: number } = {};
        t.columns.forEach((c, i) => { if (c.roles) for (const r of Object.keys(c.roles)) if (c.roles[r]) idx[r] = i; });
        const g = (r: powerbi.DataViewTableRow, k: string): unknown => (idx[k] === undefined ? "" : r[idx[k]]);
        const m = new Map<number, SenU>();
        for (const r of t.rows) {
            const l = String(g(r, "snLec")).split("~");
            const k = num(l[0]) - 1;
            if (k < 0) continue;
            const id = num(g(r, "snId"));
            let u = m.get(id);
            if (!u) {
                const e = String(g(r, "snEq")).split("~");
                u = {
                    id, tag: String(g(r, "tag")), modelo: String(g(r, "modelo")), faena: String(g(r, "faena")), region: String(g(r, "region")),
                    st: e[0] || "ok", salud: num(e[1]), des: num(e[2]), rul: num(e[3]), hor: num(e[4]), f: e[5] || "", sev: num(e[6]), faults: this.parseFallas(e[8] || ""),
                    comp: String(g(r, "componente")), mineral: String(g(r, "mineral")), tr: num(g(r, "tr")), estB: String(g(r, "estado")), anio: num(e[7]),
                    x: num(g(r, "mapaX")), y: num(g(r, "mapaY")), lado: String(g(r, "mapaLado")), ly: num(g(r, "mapaEtiquetaY")), s: []
                };
                m.set(id, u);
            }
            const ser = (l[11] || "").split(",").map(Number).filter(v => isFinite(v));
            const val = num(l[5]);
            u.s[k] = { key: l[1] || "", nom: l[2] || "", uni: l[3] || "", dec: num(l[4]), val, exp: num(l[6]), st: l[7] || "ok", warn: num(l[8]), bad: num(l[9]), lim: num(l[10]), ser: ser.length ? ser : [val] };
        }
        return [...m.values()].map(u => { u.s = u.s.filter(Boolean); return u; }).sort((a, b) => a.id - b.id);
    }

    private parseFallas(txt: string): SenFa[] {
        if (!txt) return [];
        return txt.split("||").map(p => {
            const a = p.split("^");
            const fx: { [k: string]: number } = {};
            (a[2] || "").split(";").forEach(kv => { const q = kv.split("="); if (q[0]) fx[q[0]] = num(q[1]); });
            return { key: a[0] || "", name: a[1] || "", fx, desc: a[3] || "" };
        }).filter(f => f.key);
    }

    private renderSen(dv: DataView | undefined): void {
        let units = this.parseSen(dv);
        // equipo en seguimiento: toda la hoja (tarjetas, totales y mapa) se queda con ese equipo
        const st = dv && dv.table, si = st ? st.columns.findIndex(c => c.roles && c.roles["seg"]) : -1;
        const seg = si >= 0 && st && st.rows && st.rows.length ? String(st.rows[0][si] ?? "-") : "-";
        // si se eligio aqui (abriendo su tarjeta) se siguen viendo todos, con su detalle abierto
        const mio = this.senMine.has(seg), antes = this.senSeg;
        if (!mio && units.some(u => u.tag === seg)) units = units.filter(u => u.tag === seg);
        if (seg !== antes) {
            this.senSeg = seg;
            // se solto con la ✕ de arriba: se cierra el detalle que lo habia elegido
            if (seg === "-" && this.senMine.has(antes) && this.senPend !== "abrir") { const s = this.senU.find(u => u.id === this.senSel); if (s && s.tag === antes) this.senClose(false); }
            if (seg === this.senPick || seg === "-") this.senPend = "";
        }
        if (seg !== antes && !mio && !this.senMine.has(antes)) { this.senF = { faena: "all", model: "all", state: "all", q: "", sort: this.senF.sort }; }
        if (!units.length) {
            this.builtMode = "";
            this.senSig = "";
            this.root.className = "fls";
            this.setHtml(this.root, `<div style="margin:auto;color:var(--mu);font-size:14.4px;text-align:center;padding:16px">Agrega los campos del dashboard de sensores (SenEquipo, SenLectura y DimFaena).</div>`);
            return;
        }
        const sig = units.map(u => u.id + u.st + u.s.length + u.f).join(",");
        if (this.builtMode !== "sensores" || sig !== this.senSig) {
            this.senSig = sig;
            this.senU = units;
            this.senSel = -1;
            this.builtMode = "sensores";
            this.root.className = "fls fls-sen" + (this.light ? " light" : "");
            this.senBuild();
            // equipo en seguimiento: se abre su detalle
            if (units.length === 1 && units[0].tag === seg) this.senOpen(units[0].id);
        }
        this.senPaint();
        this.senJump();
    }
    private senMine = new Set<string>();
    private senPick = "";
    private senPend = "";
    // texto junto a los botones nativos de salto
    private senJump(): void {
        const j = this.root.querySelector("#sd-jump") as HTMLElement | null;
        if (j) this.setHtml(j, this.senSeg !== "-" ? "Abrir <b>" + esc(this.senSeg) + "</b>:" : this.senPend === "abrir" ? "Eligiendo…" : "Abre un equipo para verlo en:");
    }

    private senBuild(): void {
        const U = this.senU, F = this.senF;
        const faenas = [...new Set(U.map(u => u.faena))].sort((a, b) => a.localeCompare(b));
        const modelos = [...new Set(U.map(u => u.modelo))].sort((a, b) => a.localeCompare(b));
        const opt = (v: string, t: string, cur: string) => `<option value="${esc(v)}"${v === cur ? " selected" : ""}>${esc(t)}</option>`;
        const nS = U.length ? U[0].s.length : 5;
        this.setHtml(this.root,
            `<div class="sd-box">` +
            `<div class="sd-head"><div><b><svg class="gi" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 8 L11.3 4.7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="8" cy="8" r="1.5" fill="currentColor"/></svg>Dashboard de sensores</b><span class="sd-sub2">· ${U.length === 1 ? "siguiendo " + esc(U[0].tag) : "flota de " + U.length + " equipos"} · ${nS} sensores por equipo · datos simulados</span></div>` +
            `<div class="sd-hr"><span class="sd-live${this.senPaused ? " off" : ""}" id="sd-live">${this.senPaused ? "❚❚ En pausa" : "● En vivo"}</span><button class="sd-btn" type="button" data-a="pp" id="sd-pp">${this.senPaused ? "▶ Reanudar" : "⏸ Pausar"}</button><button class="sd-btn" type="button" data-a="exp">Exportar flota (CSV)</button><button class="sd-btn pri" type="button" id="sd-xslot" data-a="x" style="visibility:hidden">Cerrar ✕</button></div></div>` +
            `<div class="sd-kpis" id="sd-kpis"></div>` +
            `<div class="sd-filters"><select id="sd-f-faena" class="sd-in" aria-label="Faena">${opt("all", "Todas las faenas", F.faena)}${faenas.map(f => opt(f, f, F.faena)).join("")}</select>` +
            `<select id="sd-f-model" class="sd-in" aria-label="Modelo">${opt("all", "Todos los modelos", F.model)}${modelos.map(f => opt(f, f, F.model)).join("")}</select>` +
            `<select id="sd-f-state" class="sd-in" aria-label="Estado">${opt("all", "Todos los estados", F.state)}${opt("bad", "Alarma", F.state)}${opt("warn", "Advertencia", F.state)}${opt("ok", "Normal", F.state)}</select>` +
            `<input id="sd-f-q" class="sd-in" type="search" placeholder="Buscar tag, modelo o faena…" style="min-width:210px" aria-label="Buscar" value="${esc(F.q)}">` +
            `<select id="sd-f-sort" class="sd-in" aria-label="Ordenar">${opt("sev", "Orden: estado (críticos primero)", F.sort)}${opt("health", "Orden: salud (menor primero)", F.sort)}${opt("wear", "Orden: desgaste (mayor primero)", F.sort)}${opt("tag", "Orden: tag", F.sort)}</select>` +
            `<span id="sd-count" class="sd-sub2" style="margin-left:auto"></span></div>` +
            `<div class="sd-body"><aside class="sd-mapbox"><div class="sd-mt">Faenas por estado · clic para filtrar</div><div id="sd-map"></div>` +
            `<div class="sd-leg"><span class="st-ok"><i></i>Normal</span><span class="st-warn"><i></i>Con advertencias</span><span class="st-bad"><i></i>Con alarmas</span></div></aside>` +
            `<section id="sd-grid" class="sd-grid"></section></div>` +
            `<div class="sd-note"><span>Valores simulados con las mismas fórmulas y umbrales del Gemelo digital. Cada punto del gráfico equivale a 1 minuto simulado (se actualiza cada 1,5 s). Los equipos con falla activa evolucionan solos.</span><span id="sd-jump"></span></div>` +
            `<aside id="sd-dr" class="sd-drawer" aria-label="Detalle del equipo"></aside></div>`);
        this.senSigK = ""; this.senSigG = ""; this.senSigM = "";
        const box = this.root.querySelector(".sd-box") as HTMLElement;
        const el = (id: string) => box.querySelector("#" + id) as HTMLInputElement;
        const chg = () => { F.faena = el("sd-f-faena").value; F.model = el("sd-f-model").value; F.state = el("sd-f-state").value; F.q = el("sd-f-q").value; F.sort = el("sd-f-sort").value; this.senPaint(); };
        ["sd-f-faena", "sd-f-model", "sd-f-state", "sd-f-sort"].forEach(id => { el(id).onchange = chg; });
        el("sd-f-q").oninput = chg;
        box.onclick = (ev: MouseEvent) => {
            const t = ev.target as Element;
            const k = t.closest("[data-st]") as HTMLElement | null;
            if (k) { const s = k.getAttribute("data-st") as string; F.state = (F.state === s || s === "all") ? "all" : s; el("sd-f-state").value = F.state; this.senPaint(); return; }
            const f = t.closest("[data-f]") as Element | null;
            if (f) { const n = f.getAttribute("data-f") as string; F.faena = F.faena === n ? "all" : n; el("sd-f-faena").value = F.faena; this.senPaint(); return; }
            const b = t.closest("button[data-a]") as HTMLElement | null;
            if (b) {
                const a = b.getAttribute("data-a");
                if (a === "pp") {
                    this.senPaused = !this.senPaused;
                    b.textContent = this.senPaused ? "▶ Reanudar" : "⏸ Pausar";
                    const l = el("sd-live"); l.textContent = this.senPaused ? "❚❚ En pausa" : "● En vivo"; l.classList.toggle("off", this.senPaused);
                } else if (a === "dx") this.senClose();
                else if (a === "exp") this.senExport();
                else if (a === "csv") { const u = this.senU.find(x => x.id === this.senSel); if (u) this.senExport(u); }
                return;
            }
            if (t.closest("#sd-dr")) return;
            const c = t.closest(".sd-card") as HTMLElement | null;
            if (c) { const id = Number(c.getAttribute("data-id")); if (this.senSel === id) this.senClose(); else {
                this.senOpen(id);
                const u = this.senU.find(x => x.id === id);
                if (u && u.tag !== this.senSeg) { this.senMine.add(u.tag); this.senPick = u.tag; this.senPend = "abrir"; this.follow(u.tag); this.senJump(); }
            } }
        };
        window.clearInterval(this.senTimer);
        this.senTimer = window.setInterval(() => this.senTick(), 1500);
    }

    private senMarkSel(): void {
        this.root.querySelectorAll(".sd-card").forEach(e => e.classList.toggle("sel", Number(e.getAttribute("data-id")) === this.senSel));
    }

    private senVisible(): SenU[] {
        const F = this.senF, q = F.q.trim().toLowerCase();
        const list = this.senU.filter(u => {
            if (F.faena !== "all" && u.faena !== F.faena) return false;
            if (F.model !== "all" && u.modelo !== F.model) return false;
            if (F.state !== "all" && u.st !== F.state) return false;
            if (q && !(u.tag + " " + u.modelo + " " + u.faena + " " + u.region).toLowerCase().includes(q)) return false;
            return true;
        });
        const cmp: { [k: string]: (a: SenU, b: SenU) => number } = {
            sev: (a, b) => SEN_RANK[b.st] - SEN_RANK[a.st] || a.salud - b.salud || a.id - b.id,
            health: (a, b) => a.salud - b.salud || a.id - b.id,
            wear: (a, b) => b.des - a.des || a.id - b.id,
            tag: (a, b) => a.id - b.id
        };
        return list.sort(cmp[F.sort] || cmp.sev);
    }

    private senSpark(s: SenS): string {
        const h = s.ser.slice(-40);
        if (h.length < 2) return "0,8 56,8";
        const lo = Math.min(...h), hi = Math.max(...h), mid = (lo + hi) / 2;
        const half = Math.max((hi - lo) / 2 * 1.15, s.warn || Math.abs(mid) * .03 || 1), mn = mid - half, mx = mid + half;
        return h.map((v, i) => (i / (h.length - 1) * 56).toFixed(1) + "," + (15 - (v - mn) / (mx - mn) * 14).toFixed(1)).join(" ");
    }

    private senCard(u: SenU): string {
        return `<div class="sd-card st-${u.st}${this.senSel === u.id ? " sel" : ""}" data-id="${u.id}"><div class="sd-ch"><b class="sd-tag">${esc(u.tag)}</b><span class="sd-chip">${SEN_CHIP[u.st] || u.st}</span></div>` +
            `<div class="sd-s">${esc(u.modelo)} · ${esc(u.faena)}</div><div class="sd-hb"><u><i style="width:${u.salud}%"></i></u><span>${u.salud.toFixed(0)} pts</span></div>` +
            u.s.map((s, i) => `<div class="sd-row st-${s.st}" data-i="${i}"><span class="sd-lb" title="${esc(s.nom)}">${esc(s.nom)}</span><b>${s.val.toFixed(s.dec)} ${esc(s.uni)}</b><svg viewBox="0 0 56 16" preserveAspectRatio="none"><polyline fill="none" stroke-width="1.4" stroke-linejoin="round" points="${this.senSpark(s)}"/></svg></div>`).join("") + `</div>`;
    }

    private senMapSvg(): string {
        const cnt = new Map<string, { ok: number; warn: number; bad: number; n: number; x: number; y: number; lado: string; ly: number }>();
        for (const u of this.senU) {
            let c = cnt.get(u.faena);
            if (!c) { c = { ok: 0, warn: 0, bad: 0, n: 0, x: u.x, y: u.y, lado: u.lado, ly: u.ly }; cnt.set(u.faena, c); }
            (c as any)[u.st]++; c.n++;
        }
        let s = `<svg class="sd-svg" viewBox="-50 0 500 732" preserveAspectRatio="xMidYMid meet"><rect x="-50" y="0" width="500" height="732" fill="var(--map-sea)"/>`;
        [108, 308, 508, 708].forEach((y, i) => { s += `<line class="grat" x1="-50" x2="450" y1="${y}" y2="${y}"/><text class="map-lbl" x="8" y="${y - 4}">${[20, 25, 30, 35][i]}°S</text>`; });
        for (const d of LAND_PATHS) s += `<path class="map-land" d="${d}"/>`;
        s += `<path class="map-chile" id="sd-chile" d="${CHILE_PATH}"/><clipPath id="sd-clip"><use href="#sd-chile"/></clipPath>`;
        for (const y of REGION_LINES) s += `<line class="reg-line" x1="-50" x2="450" y1="${y}" y2="${y}" clip-path="url(#sd-clip)"/>`;
        for (const l of REGION_LABELS) s += `<text class="map-reg" x="425" y="${l.y}" text-anchor="end">${esc(l.t)}</text>`;
        s += `<text class="map-lbl" x="300" y="70">BOLIVIA</text><text class="map-lbl" x="330" y="470">ARGENTINA</text><text class="map-lbl" transform="translate(22 310) rotate(-90)">OCÉANO PACÍFICO</text>`;
        for (const [name, c] of cnt) {
            const w = c.bad ? "bad" : c.warn ? "warn" : "ok", R = c.lado === "R", lx = R ? 268 : 112, ex = R ? 250 : 114;
            const lead = R ? `M${f1(c.x)} ${f1(c.y)}L${ex} ${f1(c.ly)}H${lx - 4}` : `M${f1(c.x)} ${f1(c.y)}H${lx + 2}`;
            s += `<g class="sd-fa st-${w}${this.senF.faena === name ? " act" : ""}" data-f="${esc(name)}" tabindex="0" role="button"><title>${esc(name)} · ${c.n} equipos · ${c.bad} en alarma · ${c.warn} con advertencia · ${c.ok} normales</title>` +
                `<circle cx="${f1(c.x)}" cy="${f1(c.y)}" r="14" fill="transparent"/><path class="sd-lead" d="${lead}"/>${c.bad ? `<circle class="sd-ring" cx="${f1(c.x)}" cy="${f1(c.y)}" r="8"/>` : ""}` +
                `<circle class="sd-dot" cx="${f1(c.x)}" cy="${f1(c.y)}" r="${(5 + Math.min(3, c.bad * .6)).toFixed(1)}"/><text x="${lx}" y="${f1(c.ly + 3.5)}" text-anchor="${R ? "start" : "end"}">${esc(name)} <tspan class="sd-c">· ${c.n}${c.bad ? " · ▲" + c.bad : ""}</tspan></text></g>`;
        }
        return s + `</svg>`;
    }

    private senPaint(): void {
        const q = (id: string) => this.root.querySelector("#" + id) as HTMLElement;
        const U = this.senU, F = this.senF;
        const c: { [k: string]: number } = { ok: 0, warn: 0, bad: 0 };
        let sens = 0, tot = 0, hs = 0;
        U.forEach(u => { c[u.st] = (c[u.st] || 0) + 1; hs += u.salud; u.s.forEach(s => { tot++; if (s.st !== "ok") sens++; }); });
        const n = U.length || 1;
        const K: Array<[string, string, string, string, string]> = [
            ["all", "Equipos", String(U.length), "", "var(--tw-real)"],
            ["ok", "Normal", String(c.ok), Math.round(c.ok / n * 100) + " %", "var(--tw-ok)"],
            ["warn", "Advertencia", String(c.warn), Math.round(c.warn / n * 100) + " %", "var(--tw-warn)"],
            ["bad", "Alarma", String(c.bad), Math.round(c.bad / n * 100) + " %", "var(--tw-bad)"],
            ["", "Sensores fuera de lo normal", String(sens), "de " + tot, sens ? "var(--tw-warn)" : "var(--tw-ok)"],
            ["", "Salud promedio", (hs / n).toFixed(0), "pts", "var(--tw-real)"]
        ];
        const kh = K.map(([k, l, v, s, col]) => `<button type="button" class="sd-k${k && F.state === k ? " on" : ""}" ${k ? `data-st="${k}"` : `tabindex="-1" style="cursor:default"`}><span>${l}</span><b style="color:${col}">${v}</b><small>${s}</small></button>`).join("");
        if (kh !== this.senSigK) { this.senSigK = kh; this.setHtml(q("sd-kpis"), kh); }
        const vis = this.senVisible();
        q("sd-count").textContent = vis.length + " de " + U.length + (U.length === 1 ? " equipo" : " equipos");
        const sg = vis.map(u => u.id + u.st).join(",");
        if (sg !== this.senSigG) {
            this.senSigG = sg;
            this.setHtml(q("sd-grid"), vis.length ? vis.map(u => this.senCard(u)).join("") : `<div class="sd-empty">Ningún equipo cumple los filtros.</div>`);
        }
        const mp = this.senMapSvg();
        if (mp !== this.senSigM) { this.senSigM = mp; this.setHtml(q("sd-map"), mp); }
    }

    // ---- simulacion: mismas formulas y umbrales del original (sensorState / evalU)
    private senRnd(): number { this.senSeed = (Math.imul(this.senSeed, 1664525) + 1013904223) >>> 0; return this.senSeed / 4294967296; }

    private senSensorState(s: SenS, v: number): string {
        const w = s.warn, b = s.bad, al = s.lim, tv = s.exp, dv = v - tv, a = Math.abs(dv), pc = tv ? dv / tv * 100 : 0;
        let st = b ? (a >= b ? "bad" : a >= w ? "warn" : "ok") : (Math.abs(pc) >= 40 ? "bad" : Math.abs(pc) >= 15 ? "warn" : "ok");
        if (al) { if (v >= al) st = "bad"; else if (v >= al * .92 && st === "ok") st = "warn"; }
        return st;
    }

    private senEval(u: SenU): void {
        const fx = u.f ? u.faults.find(a => a.key === u.f) : undefined;
        let st = "ok", pen = 0;
        for (const s of u.s) {
            let v = s.exp * (1 + (this.senRnd() - .5) * .03);
            if (fx && fx.fx[s.key]) v += fx.fx[s.key] * u.sev;
            s.val = v;
            s.st = this.senSensorState(s, v);
            if (SEN_RANK[s.st] > SEN_RANK[st]) st = s.st;
            if (s.lim) pen += Math.max(0, Math.min(1, (v - s.lim * .9) / (s.lim * .1))) * 25;
            s.ser.push(v);
            if (s.ser.length > 120) s.ser.shift();
        }
        u.salud = Math.max(0, Math.min(100, 100 - u.des * .35 - pen));
        if (u.des >= 90 || u.rul < 300) st = "bad"; else if ((u.des >= 70 || u.rul < 800) && st === "ok") st = "warn";
        u.st = st;
    }

    private senTick(): void {
        if (this.senPaused || this.builtMode !== "sensores") return;
        for (const u of this.senU) {
            if (u.f && u.sev < 1) u.sev = Math.min(1, u.sev + .006);
            u.hor += 1 / 60;
            this.senEval(u);
        }
        this.senRefresh();
    }

    private senRefresh(): void {
        this.senPaint();
        this.senUpdCards();
        this.senPaintDrawer();
    }

    private senUpdCards(): void {
        const byId = new Map<number, SenU>(this.senU.map(u => [u.id, u]));
        this.root.querySelectorAll(".sd-card").forEach(card => {
            const u = byId.get(Number(card.getAttribute("data-id")));
            if (!u) return;
            card.className = "sd-card st-" + u.st + (this.senSel === u.id ? " sel" : "");
            (card.querySelector(".sd-chip") as HTMLElement).textContent = SEN_CHIP[u.st] || u.st;
            (card.querySelector(".sd-hb i") as HTMLElement).style.width = u.salud + "%";
            (card.querySelector(".sd-hb span") as HTMLElement).textContent = u.salud.toFixed(0) + " pts";
            card.querySelectorAll(".sd-row").forEach(row => {
                const s = u.s[Number(row.getAttribute("data-i"))];
                if (!s) return;
                row.className = "sd-row st-" + s.st;
                (row.querySelector("b") as HTMLElement).textContent = s.val.toFixed(s.dec) + " " + s.uni;
                (row.querySelector("polyline") as Element).setAttribute("points", this.senSpark(s));
            });
        });
    }

    // ---- panel de detalle del equipo
    private senOpen(id: number): void {
        const u = this.senU.find(x => x.id === id);
        const dr = this.root.querySelector("#sd-dr") as HTMLElement | null;
        if (!u || !dr) return;
        this.senSel = id;
        this.setHtml(dr,
            `<div class="sd-dh"><div><h3>${esc(u.tag)} <span class="sd-chip" id="sd-dchip" style="margin-left:6px;font-size:calc(var(--fs) * 10px)"></span></h3><div class="sd-s" style="white-space:normal">${esc(u.modelo)} · ${esc(u.faena)} (${esc(u.region)})</div></div><button class="sd-btn" type="button" data-a="dx">Cerrar ✕</button></div>` +
            `<div class="sd-info" id="sd-di"></div>` +
            u.s.map((s, i) => `<div class="sd-sn st-ok" data-sk="${i}"><div class="sd-snh"><span>${esc(s.nom)} (${esc(s.uni)})</span><span class="sd-chip" data-sc></span></div><div class="sd-snv" data-sv></div><div data-ch></div></div>`).join("") +
            `<div class="sd-ctl"><label for="sd-fault">Forzar una falla en este equipo (simulación)</label><div style="display:flex;gap:8px;flex-wrap:wrap"><select id="sd-fault" class="sd-in" style="flex:1;min-width:200px"><option value="">Sin falla</option>${u.faults.map(f => `<option value="${esc(f.key)}">${esc(f.name)}</option>`).join("")}</select></div><div class="sd-s" id="sd-fnote" style="white-space:normal;margin-top:5px"></div></div>` +
            `<div class="sd-acts"><button class="sd-btn" type="button" data-a="csv">Exportar CSV del equipo</button></div>`);
        const fs = dr.querySelector("#sd-fault") as HTMLSelectElement;
        fs.value = u.f;
        fs.onchange = () => { u.f = fs.value; u.sev = u.f ? .3 : 0; this.senEval(u); this.senRefresh(); };
        dr.classList.add("open");
        this.senMarkSel();
        this.senPaintDrawer();
    }

    // cerrar el detalle suelta el equipo solo si se habia elegido aqui
    private senClose(soltar = true): void {
        const u = this.senU.find(x => x.id === this.senSel);
        if (soltar && u && this.senMine.has(u.tag) && (this.senSeg === u.tag || this.senPend === "abrir")) { this.senPend = "cerrar"; this.follow(NADIE); }
        this.senSel = -1;
        const dr = this.root.querySelector("#sd-dr");
        if (dr) dr.classList.remove("open");
        this.senMarkSel();
    }

    private senChart(sn: SenS): string {
        const d = sn.dec, w = sn.warn, b = sn.bad, al = sn.lim, a = sn.ser, n = a.length, ev = sn.exp, W = 460, H = 112, X0 = 46, Y0 = 8;
        if (n < 2) return "";
        let lo = Math.min(...a, ev), hi = Math.max(...a, ev);
        if (b) { lo = Math.min(lo, ev - b); hi = Math.max(hi, ev + b); }
        if (al && al < hi * 1.4 && al > lo * .6) { lo = Math.min(lo, al); hi = Math.max(hi, al); }
        const pd = (hi - lo) * .1 || 1; lo -= pd; hi += pd;
        const X = (i: number) => X0 + i / (n - 1) * (W - X0 - 6);
        const Y = (v: number) => Y0 + (H - Y0 * 2) * (1 - (v - lo) / (hi - lo));
        const T = (x: number, y: number, t: string, an: string) => `<text x="${x}" y="${y}" text-anchor="${an}" font-size="12" fill="var(--tw-muted)">${t}</text>`;
        let s = "";
        for (let j = 0; j < 4; j++) { const v = lo + (hi - lo) * j / 3, y = Y(v).toFixed(1); s += `<line x1="${X0}" x2="${W - 6}" y1="${y}" y2="${y}" stroke="var(--tw-line)"/>` + T(X0 - 5, +y + 4, v.toFixed(d), "end"); }
        s += T(X0, H + 14, "−120 min", "start") + T((X0 + W - 6) / 2, H + 14, "−60 min", "middle") + T(W - 6, H + 14, "ahora", "end");
        if (b) {
            [ev + w, ev - w].forEach(v => { if (v > lo && v < hi) s += `<line x1="${X0}" x2="${W - 6}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="var(--tw-warn)" stroke-dasharray="3 4" opacity=".8"/>`; });
            [ev + b, ev - b].forEach(v => { if (v > lo && v < hi) s += `<line x1="${X0}" x2="${W - 6}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="var(--tw-bad)" stroke-dasharray="5 4" opacity=".75"/>`; });
        }
        if (al && al > lo && al < hi) s += `<line x1="${X0}" x2="${W - 6}" y1="${Y(al).toFixed(1)}" y2="${Y(al).toFixed(1)}" stroke="var(--tw-bad)" stroke-width="1.4"/>` + T(W - 8, Y(al) - 4, "límite", "end");
        const pl = (r: number[]) => r.map((v, i) => X(i).toFixed(1) + "," + Y(v).toFixed(1)).join(" ");
        return `<svg viewBox="0 0 ${W} ${H + 18}" role="img" aria-label="Histórico de ${esc(sn.nom)}">${s}<polyline points="${pl(a.map(() => ev))}" fill="none" stroke="var(--tw-twin)" stroke-width="2" stroke-dasharray="6 4"/><polyline points="${pl(a)}" fill="none" stroke="var(--tw-real)" stroke-width="2.2" stroke-linejoin="round"/></svg>`;
    }

    private senPaintDrawer(): void {
        if (this.senSel < 0) return;
        const u = this.senU.find(x => x.id === this.senSel);
        const dr = this.root.querySelector("#sd-dr") as HTMLElement | null;
        if (!u || !dr) return;
        const ch = dr.querySelector("#sd-dchip") as HTMLElement;
        ch.textContent = SEN_CHIP[u.st] || u.st; ch.className = "sd-chip st-" + u.st;
        const fa = u.f ? u.faults.find(a => a.key === u.f) : undefined;
        const rul = u.rul >= 1e4 ? "> 10 000 h" : u.rul.toFixed(0) + " h";
        const rows: Array<[string, string]> = [["Componente crítico", u.comp], ["Mineral", u.mineral], ["Año de instalación", String(u.anio)], ["Estado en Base instalada", u.estB], ["TR (vida útil restante)", u.tr + " %"],
            ["Desgaste", u.des.toFixed(1) + " %"], ["Vida restante estimada", rul], ["Horas operadas", Math.round(u.hor).toLocaleString("es-CL") + " h"], ["Salud", u.salud.toFixed(0) + " pts"], ["Falla activa", fa ? fa.name : "ninguna"]];
        this.setHtml(dr.querySelector("#sd-di") as HTMLElement, rows.map(([l, v]) => `<div><span>${l}</span><b>${esc(v)}</b></div>`).join(""));
        u.s.forEach((s, i) => {
            const box = dr.querySelector(`[data-sk="${i}"]`) as HTMLElement | null;
            if (!box) return;
            const dv = s.val - s.exp;
            box.className = "sd-sn st-" + s.st;
            const c = box.querySelector("[data-sc]") as HTMLElement; c.textContent = SEN_CHIP[s.st] || s.st;
            (box.querySelector("[data-sv]") as HTMLElement).textContent = `Real ${s.val.toFixed(s.dec)} ${s.uni} · Esperado ${s.exp.toFixed(s.dec)} · Desv. ${dv >= 0 ? "+" : ""}${dv.toFixed(s.dec)}` + (s.bad ? ` · Umbrales ±${s.warn} / ±${s.bad}` : "") + (s.lim ? ` · Límite ${s.lim}` : "");
            this.setHtml(box.querySelector("[data-ch]") as HTMLElement, this.senChart(s));
        });
        const fn = dr.querySelector("#sd-fnote") as HTMLElement | null;
        if (fn) fn.textContent = u.f ? "La falla avanza sola; su severidad es " + Math.round(u.sev * 100) + " %. Selecciona «Sin falla» para retirarla." : "Elige una falla para ver cómo aparece en los sensores de este equipo.";
    }

    public destroy(): void {
        if (this.pron) this.pron.destroy();
        window.clearTimeout(this.pickTimer);
        window.clearTimeout(this.txTimer);
        window.clearInterval(this.senTimer);
        window.clearInterval(this.aTimer);
    }

    // ---------------------------------------------------------------- seguimiento de un equipo entre hojas
    private txLast: string | null = null;
    private pron: Pronostico | null = null;
    private pickTimer: number | undefined;

    private renderPron(dv: DataView | undefined): void {
        if (!this.pron) {
            this.pron = new Pronostico(this.root, (e, h) => this.setHtml(e, h), tag => {
                this.follow(tag);
            }, (n, d) => this.bajar(n, d));
        }
        this.builtMode = "pronostico";
        this.root.className = "fls fls-pro" + (this.light ? " light" : "");
        const l = this.pron.update(dv);
        if (l === undefined) return;
        this.light = l;
        this.root.classList.toggle("light", l);
    }

    private tagFilter(options: VisualUpdateOptions): string {
        const jf: any[] = ((options as any).jsonFilters || []) as any[];
        const f = jf.find(x => x && x.target && x.target.column === "Tag" && x.values && x.values.length === 1);
        return f ? String(f.values[0]) : "";
    }

    // emisor: si la hoja quedo filtrada a un solo equipo, lo publica; si no, lo retira
    private renderSyncTx(options: VisualUpdateOptions): void {
        this.builtMode = "synctx";
        this.root.className = "fls fls-rx";
        const want = this.rows.length === 1 ? this.rows[0].tag : "";
        const cur = this.tagFilter(options), nuevo = want !== this.txLast;
        this.txCur = cur; this.txWant = want;
        // recien abierta la hoja y con un equipo elegido en otra: no pisarlo, la tabla lo va a seleccionar
        if (this.txLast === null && cur && cur !== NADIE && cur !== want) { this.txLast = want; return; }
        if (want && cur === want) this.txSeen = want;
        // fila elegida pero sin seguimiento publicado: recien abierta la hoja, o ya publicado y borrado despues con la ✕
        if (want && !cur && (this.txLast === null || (!nuevo && this.txSeen === want))) {
            this.txLast = want;
            window.clearTimeout(this.txTimer);
            this.txTimer = window.setTimeout(() => {
                if (this.txWant !== want || this.txCur) return;
                this.txSeen = "";
                this.pushTag(NADIE);
                this.txTimer = window.setTimeout(() => this.pushTag(""), 3000); // por si la tabla no tenia seleccion
            }, 500);
            return;
        }
        if (!nuevo) return;
        this.txLast = want;
        window.clearTimeout(this.txTimer);
        if (want !== cur) this.pushTag(want);
    }
    private born = Date.now();
    private clicked = false;
    private clPulso = false;
    private tabN = 0;
    // deja a la vista la fila elegida
    private verSel(): void {
        const b = this.root.querySelector(".scroll") as HTMLElement | null, t = this.root.querySelector("tr.sel") as HTMLElement | null;
        if (b && t) b.scrollTop += t.getBoundingClientRect().top - b.getBoundingClientRect().top - b.clientHeight / 2;
    }
    private txCur = "";
    private txWant = "";
    private txSeen = "";
    private txTimer: number | undefined;

    private renderSyncCl(options: VisualUpdateOptions): void {
        this.builtMode = "synccl";
        this.root.className = "fls fls-rx";
        const cur = this.tagFilter(options);
        if (this.rows.length === 1 && !cur && !this.pickTimer && Date.now() - this.born < 2500) {
            this.pickTimer = window.setTimeout(() => { this.clPulso = false; this.pushTag(""); }, 2000);
            this.clPulso = true;
            this.pushTag(this.rows[0].tag);
            return;
        }
        if (this.clPulso) return;
        if (!this.rows.length && !cur) this.pushTag(NADIE); else if (this.rows.length && cur) this.pushTag("");
    }

    private pushTag(tag: string): void {
        if (tag) this.host.applyJsonFilter(this.basicF("Flota", "Tag", tag), "general", "filter", 0 as any);
        else this.host.applyJsonFilter(null as any, "general", "filter", 1 as any);
    }

    // filtro breve en la hoja: la etiqueta de seguimiento lo recoge y lo publica; luego se retira
    private follow(tag: string): void {
        this.pushTag(tag);
        window.clearTimeout(this.pickTimer);
        this.pickTimer = window.setTimeout(() => this.pushTag(""), 1500);
    }

    // clic en un elemento con data-tag: ese equipo pasa a seguimiento
    private bindPick(): void {
        this.root.onclick = (ev: MouseEvent) => {
            const el = (ev.target as Element).closest("button[data-tag]") as HTMLButtonElement | null;
            if (!el) return;
            this.root.querySelectorAll("button[data-tag]").forEach(b => b.classList.remove("wait"));
            el.classList.add("wait");
            this.follow(el.getAttribute("data-tag") as string);
        };
    }

    private segOf(dv: DataView | undefined): string {
        const t = dv && dv.table, i = t ? t.columns.findIndex(c => c.roles && c.roles["seg"]) : -1;
        return t && t.rows && t.rows.length && i >= 0 ? String(t.rows[0][i] ?? "-") : "-";
    }

    // Agenda: mantenciones del día elegido (o del más próximo). Los botones nativos de salto van sobre la franja inferior
    private renderDia(dv: DataView | undefined): void {
        const seg = this.segOf(dv);
        const d0 = this.rows.length ? this.rows[0].fecha : null;
        const day = d0 ? this.rows.filter(r => r.fecha && this.iso(r.fecha) === this.iso(d0)).sort((a, b) => a.tag.localeCompare(b.tag)) : [];
        const ttl = d0 ? d0.toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + " · " + day.length + (day.length === 1 ? " mantención" : " mantenciones") : "Sin mantenciones";
        const kv = (k: string, v: string): string => `<div><span>${k}</span><b>${v}</b></div>`;
        this.builtMode = "dia";
        this.root.className = "fls fls-dia" + (this.light ? " light" : "");
        this.setHtml(this.root, `<h3>${esc(ttl)}</h3><div class="scroll">` + (day.length ? day.map(r => {
            const pc = this.prioCol(r.estado), on = r.tag === seg;
            return `<article class="${on ? "on" : ""}"><header><b class="tag">${esc(r.tag)}</b><span class="pill" style="color:${pc};border-color:${pc}">${esc(r.estado)}</span></header><div class="m">${esc(r.modelo)}</div><div class="mu">${esc(r.faena)}</div><p><span class="mu">Parte:</span> ${esc(r.componente)}</p>` +
                `<div class="g">${kv("Duración", r.dur + " h")}${kv("TR actual", r.tr + " %")}${kv("Repuesto en", esc(r.nodo))}${kv("Pedir antes del", r.atras ? "<i>YA</i>" : esc(this.fmtD(r.pedir)))}</div>` +
                (on ? `<div class="ok">✓ Equipo elegido</div>` : `<button type="button" data-tag="${esc(r.tag)}">◎ Elegir este equipo</button>`) + "</article>";
        }).join("") : `<div class="mu">No hay mantenciones programadas con los filtros actuales.</div>`) +
            `</div><footer>${seg !== "-" ? "Abrir <b>" + esc(seg) + "</b> en:" : "Elige un equipo y ábrelo en:"}</footer>`);
        this.bindPick();
    }

    // Bodegas: equipos que usan el repuesto de la ficha (el primero si no hay uno elegido)
    private renderEqSku(): void {
        const sku = this.rows.reduce((m, r) => !m || r.sku < m ? r.sku : m, ""), L = this.rows.filter(r => r.sku === sku).sort((a, b) => a.tr - b.tr || a.tag.localeCompare(b.tag));
        const uno = this.rows.length === 1;
        this.builtMode = "eqsku";
        this.root.className = "fls fls-eqs" + (this.light ? " light" : "");
        this.setHtml(this.root, `<h4><span>${uno ? "Equipo elegido" : "Equipos con este repuesto · elige uno"}</span><span>${L.length}${L.length === 1 ? " equipo" : " equipos"}</span></h4><div class="scroll">` + L.map(r => {
            const c = r.tr < 20 ? BAD : r.tr < 40 ? WARN : OK;
            return `<button type="button" data-tag="${esc(r.tag)}" class="${uno ? "on" : ""}"${uno ? " disabled" : ""}><b class="tag">${uno ? "✓ " : ""}${esc(r.tag)}</b><span>${esc(r.faena)}</span><span class="pill" style="color:${c};border-color:${mix(c, 50)}">TR ${r.tr}%</span></button>`;
        }).join("") + `</div>${uno ? "<small>Para ver los demás, quita el seguimiento con la ✕ de arriba.</small>" : ""}`);
        this.bindPick();
    }

    // receptor: muestra el equipo seguido y permite soltarlo
    private renderSyncRx(options: VisualUpdateOptions): void {
        this.builtMode = this.mode;
        this.root.className = "fls fls-rx";
        const tf = this.tagFilter(options), tag = tf === NADIE ? "" : tf;
        this.setHtml(this.root, tag
            ? `<div class="rx on"><span>◎ Siguiendo:</span><b>${esc(tag)}</b><button type="button" title="Dejar de seguir este equipo">✕</button></div>`
            : `<div class="rx"><span>◎ Sin equipo en seguimiento · elígelo en Base Instalada</span></div>`);
        const b = this.root.querySelector("button");
        if (b) b.onclick = () => this.pushTag("");
    }

    private dbgSel(ids: any, multi: boolean): any { return this.selMgr.select(ids, multi); }

    private makeSel(): any {
        return {
            getSelectionIds: () => [...this.selKeys].map(k => ({ getKey: () => k })),
            select: (ids: any, multi: boolean) => {
                const a = Array.isArray(ids) ? ids : [ids];
                if (!multi) this.selKeys.clear();
                a.forEach((i: any) => { const k = i.getKey(); if (multi && this.selKeys.has(k)) this.selKeys.delete(k); else this.selKeys.add(k); });
                this.applySelFilter();
                return Promise.resolve();
            },
            clear: () => { this.selKeys.clear(); this.applySelFilter(); return Promise.resolve(); },
            registerOnSelectCallback: () => undefined
        };
    }

    private applySelFilter(): void {
        const m = this.mode, keys = [...this.selKeys];
        const ag = m === "calendario" || m === "meses" || m === "programa";
        const tbl = m === "inventario" ? "Bodega" : ag ? "Agenda" : "Flota";
        const col = m === "inventario" ? "SKU" : ag ? "AgendaId" : "Tag";
        if (!keys.length) { this.host.applyJsonFilter(null as any, "general", "filter", 1 as any); return; }
        const sch = "ht" + "tp://powerbi.com/product/schema#basic";
        const fl: any[] = [{ $schema: sch, target: { table: tbl, column: col }, filterType: 1, operator: "In", values: ag ? keys.map(Number) : keys }];
        this.host.applyJsonFilter(fl as any, "general", "filter", 0 as any);
    }

    private renderFiltros(): void {
        this.rows.forEach(r => { this.optFa.add(r.faena); this.optEq.add(r.modelo); });
        const sig = this.optFa.size + "|" + this.optEq.size;
        if (this.builtMode !== "filtros") {
            this.builtMode = "filtros";
            this.optSig = "";
            this.root.className = "fls fls-fil" + (this.light ? " light" : "");
            this.setHtml(this.root,
                `<input id="fls-fq" type="text" placeholder="Buscar PN, equipo, parte o faena…" />` +
                `<span class="sel"><select id="fls-ffa"></select></span><span class="sel"><select id="fls-feq"></select></span>` +
                `<span class="sel"><select id="fls-fpr"><option value="all">Todas las prioridades</option><option>Urgente</option><option>Próxima</option><option>Planificada</option></select></span>` +
                `<button id="fls-fclr" class="clr">Limpiar filtros</button>`);
            const q = this.root.querySelector("#fls-fq") as HTMLInputElement;
            const a = this.root.querySelector("#fls-ffa") as HTMLSelectElement;
            const e = this.root.querySelector("#fls-feq") as HTMLSelectElement;
            const p = this.root.querySelector("#fls-fpr") as HTMLSelectElement;
            q.oninput = () => { window.clearTimeout(this.busTimer); this.busTimer = window.setTimeout(() => { this.fq = q.value.trim(); this.applyFilters(); }, 350); };
            a.onchange = () => { this.fFa = a.value; this.applyFilters(); };
            e.onchange = () => { this.fEq = e.value; this.applyFilters(); };
            p.onchange = () => { this.fPr = p.value; this.applyFilters(); };
            (this.root.querySelector("#fls-fclr") as HTMLElement).onclick = () => {
                this.fq = ""; this.fFa = "all"; this.fEq = "all"; this.fPr = "all";
                q.value = ""; a.value = "all"; e.value = "all"; p.value = "all";
                this.applyFilters();
            };
        }
        if (sig !== this.optSig) {
            this.optSig = sig;
            const fill = (id: string, all: string, vals: Set<string>, cur: string) => {
                const el = this.root.querySelector(id) as HTMLSelectElement;
                this.setHtml(el, `<option value="all">${all}</option>` + [...vals].sort().map(v => `<option>${esc(v)}</option>`).join(""));
                el.value = cur;
            };
            fill("#fls-ffa", "Todas las faenas", this.optFa, this.fFa);
            fill("#fls-feq", "Todos los equipos", this.optEq, this.fEq);
        }
    }

    private applyFilters(): void {
        const fl: any[] = [];
        if (this.fq) fl.push({ $schema: "ht" + "tp://powerbi.com/product/schema#advanced", target: { table: "Agenda", column: "Busqueda" }, filterType: 0, logicalOperator: "And", conditions: [{ operator: "Contains", value: this.fq }] });
        const basic = (col: string, v: string) => ({ $schema: "ht" + "tp://powerbi.com/product/schema#basic", target: { table: "Agenda", column: col }, filterType: 1, operator: "In", values: [v] });
        if (this.fFa !== "all") fl.push(basic("Faena", this.fFa));
        if (this.fEq !== "all") fl.push(basic("Modelo", this.fEq));
        if (this.fPr !== "all") fl.push(basic("Prioridad", this.fPr));
        this.host.applyJsonFilter(null as any, "general", "filter", 1 as any);
        if (fl.length) this.host.applyJsonFilter(fl as any, "general", "filter", 0 as any);
    }

    private renderBuscar(options: VisualUpdateOptions): void {
        if (this.builtMode !== "buscar") {
            this.builtMode = "buscar";
            this.root.className = "fls fls-bus" + (this.light ? " light" : "");
            this.setHtml(this.root, `<input id="fls-bq" type="text" placeholder="Buscar PN, equipo, parte o faena…" />`);
            const inp = this.root.querySelector("#fls-bq") as HTMLInputElement;
            inp.oninput = () => {
                window.clearTimeout(this.busTimer);
                this.busTimer = window.setTimeout(() => this.applyText(inp.value.trim()), 350);
            };
        }
        // reflejar el estado del filtro (por ejemplo tras "Limpiar filtros")
        const inp = this.root.querySelector("#fls-bq") as HTMLInputElement | null;
        const jf: any[] = (options as any).jsonFilters || [];
        const cur = jf.length && jf[0].conditions && jf[0].conditions[0] ? String(jf[0].conditions[0].value) : "";
        if (inp && document.activeElement !== inp && inp.value !== cur) inp.value = cur;
    }

    private applyText(q: string): void {
        if (!q) { this.host.applyJsonFilter(null as any, "general", "filter", 1 as any); return; }
        const f = { $schema: "ht" + "tp://powerbi.com/product/schema#advanced", target: { table: "Agenda", column: "Busqueda" }, filterType: 0, logicalOperator: "And", conditions: [{ operator: "Contains", value: q }] };
        this.host.applyJsonFilter(f as any, "general", "filter", 0 as any);
    }

    // ---------------------------------------------------------------- seleccion
    private applySelection(): void {
        const keys = new Set(this.selMgr.getSelectionIds().map((i: ISelectionId) => (i as any).getKey()));
        const has = keys.size > 0;
        if (this.mode === "mapa") {
            this.root.classList.toggle("has-sel", has);
            const act: string[] = [];
            this.root.querySelectorAll(".faena").forEach(el => {
                const f = this.faenas().find(x => x.name === el.getAttribute("data-faena"));
                const on = !!f && f.rows.some(r => keys.has((r.id as any).getKey()));
                el.classList.toggle("act", on);
                const dot = el.querySelector(".dot");
                if (dot) { dot.setAttribute("fill", on ? "var(--act)" : (f && f.contrato ? OK : BAD)); }
                if (on && f) act.push(f.name);
            });
            const n = this.root.querySelector("#fls-selname");
            if (n) n.textContent = !has ? `Todas (${this.rows.length} Equipos)` : act.length === 1 ? act[0] : `${act.length} faenas`;
        } else if (this.mode === "calendario") {
            const sel = new Set<string>();
            this.rows.forEach(r => { if (r.fecha && keys.has((r.id as any).getKey())) sel.add(this.dkey(r.fecha)); });
            if (!sel.size && this.rows.length && this.rows[0].fecha) sel.add(this.dkey(this.rows[0].fecha));
            this.root.querySelectorAll(".cell").forEach(el => el.classList.toggle("sel", sel.has(el.getAttribute("data-k") || "")));
        } else if (this.mode === "meses") {
            const sel = new Set<number>();
            this.rows.forEach(r => { if (keys.has((r.id as any).getKey())) sel.add(r.mesIdx); });
            if (!sel.size && this.rows.length) sel.add(Math.min(...this.rows.map(r => r.mesIdx)));
            this.root.querySelectorAll(".mcol").forEach(el => el.classList.toggle("on", sel.has(Number(el.getAttribute("data-m")))));
        } else {
            this.root.querySelectorAll("tr[data-i]").forEach(el => {
                const r = this.rows[Number(el.getAttribute("data-i"))];
                el.classList.toggle("sel", !!r && keys.has((r.id as any).getKey()));
            });
        }
    }
}
