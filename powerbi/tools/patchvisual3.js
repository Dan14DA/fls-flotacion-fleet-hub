// Visual propio v1.2: modos "calendario", "meses", "programa" y "buscar" (pagina Agenda de mantenciones)
const fs = require('fs');
const F = (require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/visuals/FlotaInteractiva/');
let ts = fs.readFileSync(F + 'src/visual.ts', 'utf8');
if (ts.includes('renderCal')) { console.log('ya aplicado'); process.exit(0); }
const rep = (a, b) => { if (!ts.includes(a)) { console.log('NO ENCONTRADO (ts):', a.slice(0, 80)); process.exit(1); } ts = ts.replace(a, b); };

rep('ltf: number;\n    id: ISelectionId;', 'ltf: number;\n    fecha: Date | null; pedir: Date | null; dias: number; dur: number; nodo: string; atras: boolean; mesIdx: number; total: number;\n    id: ISelectionId;');
rep('export class Visual implements IVisual {', 'type Mode = "mapa" | "tabla" | "inventario" | "calendario" | "meses" | "programa" | "buscar";\n\nexport class Visual implements IVisual {');
rep('private mode: "mapa" | "tabla" | "inventario" = "mapa";', 'private mode: Mode = "mapa";\n    private calMonth: Date | null = null;\n    private calSig = "";\n    private busTimer: number | undefined;');
rep('this.mode = m === "tabla" ? "tabla" : m === "inventario" ? "inventario" : "mapa";',
  'this.mode = (["tabla", "inventario", "calendario", "meses", "programa", "buscar"].includes(m) ? m : "mapa") as Mode;\n        const agMode = ["calendario", "meses", "programa", "buscar"].includes(m);');
rep('        if (!this.rows.length) {\n            this.builtMode = "";',
  '        if (this.mode === "buscar") { this.renderBuscar(options); this.root.classList.toggle("light", this.light); return; }\n        if (!this.rows.length && !agMode) {\n            this.builtMode = "";');
rep('if (this.mode === "mapa") this.renderMap(); else if (this.mode === "inventario") this.renderInv(); else this.renderTable();',
  'if (this.mode === "mapa") this.renderMap(); else if (this.mode === "inventario") this.renderInv(); else if (this.mode === "calendario") this.renderCal(); else if (this.mode === "meses") this.renderMeses(); else if (this.mode === "programa") this.renderProg(); else this.renderTable();');
rep('panol: num(g(r, "stockPanol"))', 'fecha: toDate(g(r, "fecha")), pedir: toDate(g(r, "pedir")), dias: num(g(r, "dias")), dur: num(g(r, "dur")), nodo: String(g(r, "nodo")), atras: num(g(r, "atrasado")) > 0, mesIdx: num(g(r, "mesIdx")), total: num(g(r, "total")),\n            panol: num(g(r, "stockPanol"))');
rep('const f1 = (n: number)', 'const toDate = (v: unknown): Date | null => { if (v instanceof Date) return v; if (v === "" || v === null || v === undefined) return null; const d = new Date(String(v)); return isNaN(d.getTime()) ? null : d; };\nconst f1 = (n: number)');
rep('out.sort((a, b) => (a.tag || a.sku).localeCompare(b.tag || b.sku));',
  'out.sort((a, b) => (a.fecha && b.fecha && a.fecha.getTime() !== b.fecha.getTime()) ? a.fecha.getTime() - b.fecha.getTime() : (a.tag || a.sku).localeCompare(b.tag || b.sku));\n        out.forEach((r, k) => { r.i = k; });');

const agenda = `
    // ---------------------------------------------------------------- agenda de mantenciones
    private dkey(d: Date): string { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
    private fmtD(d: Date | null): string { return d ? d.toLocaleDateString("es-CL", { day: "2-digit", month: "short", year: "numeric" }).replace(/\\./g, "").replace(/ de /g, " ") : ""; }
    private prioCol(p: string): string { return p === "Urgente" ? BAD : p === "Próxima" ? WARN : OK; }
    private selectRows(rs: Row[], multi: boolean): void {
        const sel = this.selMgr.getSelectionIds().map((i: ISelectionId) => (i as any).getKey() as string);
        const ids = rs.map(r => r.id);
        if (!ids.length) { this.selMgr.clear().then(() => this.applySelection()); return; }
        const mine = ids.map(i => (i as any).getKey() as string);
        const same = sel.length === mine.length && mine.every(k => sel.includes(k));
        if (same && !multi) { this.selMgr.clear().then(() => this.applySelection()); return; }
        this.selMgr.select(ids, multi).then(() => this.applySelection());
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
        const first = this.calMonth as Date;
        const byDay = new Map<string, Row[]>();
        list.forEach(r => { const k = this.dkey(r.fecha as Date); const a = byDay.get(k) || []; a.push(r); byDay.set(k, a); });
        const gs = new Date(first); gs.setDate(1 - ((first.getDay() + 6) % 7));
        const tk = this.dkey(today);
        let cells = "";
        for (let i = 0; i < 42; i++) {
            const d = new Date(gs); d.setDate(gs.getDate() + i);
            const k = this.dkey(d), ev = byDay.get(k) || [], inM = d.getMonth() === first.getMonth();
            const chips = ev.slice(0, 3).map(e => \`<span class="ev" style="color:\${this.prioCol(e.estado)};border-color:\${this.prioCol(e.estado)};background:\${mix(this.prioCol(e.estado), 18)}" title="\${esc(e.tag + " · " + e.faena + " · " + e.componente)}">\${esc(e.faena.split(" ")[0])} · \${esc(e.tag.replace("FLS-CL-", ""))}</span>\`).join("") + (ev.length > 3 ? \`<span class="more">+\${ev.length - 3} más</span>\` : "");
            cells += \`<div class="cell\${inM ? "" : " out"}\${k === tk ? " today" : ""}" data-k="\${k}"><div class="ch"><span class="dn">\${d.getDate()}</span>\${ev.length ? \`<span class="cnt">\${ev.length}</span>\` : ""}</div>\${chips}</div>\`;
        }
        const title = first.toLocaleDateString("es-CL", { month: "long", year: "numeric" }).replace(/(^|\\s)(\\p{L})/gu, (_m, a, b) => a + b.toUpperCase());
        this.setHtml(this.root,
            \`<div class="chead"><div class="ctitle">\${esc(title)}</div><div class="cr"><span class="leg"><i style="background:\${BAD}"></i>Urgente (≤ 7 d) <i style="background:\${WARN}"></i>Próxima (≤ 30 d) <i style="background:\${OK}"></i>Planificada</span>\` +
            \`<button class="nb" data-nav="-1">‹</button><button class="nb hoy" data-nav="0">Hoy</button><button class="nb" data-nav="1">›</button></div></div>\` +
            \`<div class="wk">\${["LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB", "DOM"].map(x => \`<span>\${x}</span>\`).join("")}</div><div class="cgrid">\${cells}</div>\`);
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
        const cols = cnt.map((n, i) => \`<div class="mcol" data-m="\${i}"><div class="track"><div class="stack" style="height:\${Math.max(8, n / mx * 100)}%"><span class="mn">\${n}</span><i></i></div></div><span class="ml">\${MS[(m0 + i) % 12]}</span></div>\`).join("");
        this.setHtml(this.root, \`<div class="mhead">▥ CARGA DE MANTENCIONES POR MES <span>(clic en un mes para ir al calendario)</span></div><div class="mbars">\${cols}</div>\`);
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
                \`<div class="phead"><div class="ptt">▤ PROGRAMA DE MANTENCIONES</div><div class="pc" id="fls-pc"></div></div>\` +
                \`<div class="scroll"><table><colgroup>\${[10, 12, 20, 22, 7, 9, 10, 10].map(w => \`<col style="width:\${w}%">\`).join("")}</colgroup><thead><tr>\${["Fecha", "Faena", "Equipo", "Parte a cambiar", "Duración", "Prioridad", "Repuesto en", "Pedir antes del"].map((h, i) => \`<th\${i === 4 ? ' style="text-align:right"' : i === 5 ? ' style="text-align:center"' : ""}>\${h}</th>\`).join("")}</tr></thead><tbody id="fls-pbody"></tbody></table></div>\`);
            this.root.onclick = (ev: MouseEvent) => {
                const tr = (ev.target as Element).closest("tr[data-i]") as HTMLElement | null;
                if (!tr) return;
                const r = this.rows[Number(tr.getAttribute("data-i"))];
                if (r) this.selectRows([r], ev.ctrlKey || ev.metaKey || ev.shiftKey);
            };
        }
        const html = this.rows.map(r => {
            const pc = this.prioCol(r.estado);
            return \`<tr data-i="\${r.i}"><td class="mono b">\${esc(this.fmtD(r.fecha))}</td><td>\${esc(r.faena)}</td>\` +
                \`<td class="two"><span class="tag">\${esc(r.tag)}</span><br><span class="muted">\${esc(r.modelo)}</span></td><td class="b">\${esc(r.componente)}</td>\` +
                \`<td class="mono" style="text-align:right">\${r.dur} h</td><td style="text-align:center"><span class="pill" style="color:\${pc};border-color:\${pc};background:transparent">\${esc(r.estado)}</span></td>\` +
                \`<td class="b">\${esc(r.nodo)}</td><td class="mono\${r.atras ? " late" : ""}">\${r.atras ? "YA" : esc(this.fmtD(r.pedir))}</td></tr>\`;
        }).join("");
        const body = this.root.querySelector("#fls-pbody");
        if (body) this.setHtml(body, html || \`<tr><td colspan="8" class="muted">No hay mantenciones con estos filtros.</td></tr>\`, true);
        const pc = this.root.querySelector("#fls-pc");
        if (pc) pc.textContent = "Mostrando " + this.rows.length + (this.rows.length && this.rows[0].total ? " de " + this.rows[0].total : "") + " mantenciones";
        this.applySelection();
    }

    private renderBuscar(options: VisualUpdateOptions): void {
        if (this.builtMode !== "buscar") {
            this.builtMode = "buscar";
            this.root.className = "fls fls-bus" + (this.light ? " light" : "");
            this.setHtml(this.root, \`<input id="fls-bq" type="text" placeholder="Buscar PN, equipo, parte o faena…" />\`);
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
        const f = { $schema: "http://powerbi.com/product/schema#advanced", target: { table: "Agenda", column: "Busqueda" }, filterType: 0, logicalOperator: "And", conditions: [{ operator: "Contains", value: q }] };
        this.host.applyJsonFilter(f as any, "general", "filter", 0 as any);
    }

    // ---------------------------------------------------------------- seleccion`;
rep('\n    // ---------------------------------------------------------------- seleccion', agenda);

// resaltado de seleccion en calendario y meses
rep('        } else {\n            this.root.querySelectorAll("tr[data-i]")',
  `        } else if (this.mode === "calendario") {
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
            this.root.querySelectorAll("tr[data-i]")`);
fs.writeFileSync(F + 'src/visual.ts', ts);

// capacidades
let c = fs.readFileSync(F + 'capabilities.json', 'utf8');
const R = [['fecha', 'Fecha', 'Grouping'], ['pedir', 'Pedir antes del', 'Grouping'], ['dias', 'Días', 'Grouping'], ['dur', 'Duración h', 'Grouping'], ['nodo', 'Repuesto en', 'Grouping'], ['atrasado', 'Pedido atrasado', 'Grouping'], ['mesIdx', 'Mes (índice)', 'Grouping'], ['total', 'Total', 'Measure']];
c = c.replace('{ "displayName": "Lead time fábrica", "name": "ltFab", "kind": "Grouping" }',
  '{ "displayName": "Lead time fábrica", "name": "ltFab", "kind": "Grouping" },\n' + R.map(([n, d, k]) => `        { "displayName": "${d}", "name": "${n}", "kind": "${k}" }`).join(',\n'));
c = c.replace('{ "for": { "in": "ltFab" } }', '{ "for": { "in": "ltFab" } },\n' + R.map(([n]) => `                        { "for": { "in": "${n}" } }`).join(',\n'));
c = c.replace('{ "value": "inventario", "displayName": "Inventario de repuestos" }',
  '{ "value": "inventario", "displayName": "Inventario de repuestos" },\n' + [['calendario', 'Calendario de mantenciones'], ['meses', 'Carga por mes'], ['programa', 'Programa de mantenciones'], ['buscar', 'Buscador']].map(([v, d]) => `                            { "value": "${v}", "displayName": "${d}" }`).join(',\n'));
c = c.replace('"objects": {\n        "vista": {', '"objects": {\n        "general": { "properties": { "filter": { "type": { "filter": true } } } },\n        "vista": {');
fs.writeFileSync(F + 'capabilities.json', c);
let st = fs.readFileSync(F + 'src/settings.ts', 'utf8');
st = st.replace('{ value: "inventario", displayName: "Inventario de repuestos" }\n        ],', '{ value: "inventario", displayName: "Inventario de repuestos" },\n            { value: "calendario", displayName: "Calendario de mantenciones" },\n            { value: "meses", displayName: "Carga por mes" },\n            { value: "programa", displayName: "Programa de mantenciones" },\n            { value: "buscar", displayName: "Buscador" }\n        ],');
fs.writeFileSync(F + 'src/settings.ts', st);

// estilos (letras ya escaladas x1.2)
let l = fs.readFileSync(F + 'style/visual.less', 'utf8');
l += `
/* ---------- agenda ---------- */
.fls-cal { padding: 16px 18px; }
.fls-cal .chead { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.fls-cal .ctitle { font-weight: 800; font-size: 16.8px; color: var(--tx); }
.fls-cal .cr { display: flex; align-items: center; gap: 8px; }
.fls-cal .leg { font-family: Consolas, monospace; font-size: 12px; color: var(--mu); margin-right: 10px; }
.fls-cal .leg i { display: inline-block; width: 9px; height: 9px; border-radius: 2px; margin: 0 4px 0 10px; }
.fls-cal .nb { background: var(--act2); color: var(--tx); border: 1px solid var(--act2b); border-radius: 10px; padding: 7px 14px; font-size: 14.4px; font-weight: 700; cursor: pointer; }
.fls-cal .nb.hoy { color: var(--c); }
.fls-cal .nb:hover { filter: brightness(1.25); }
.fls-cal .wk { display: grid; grid-template-columns: repeat(7, 1fr); gap: 7px; text-align: center; font-size: 12px; font-weight: 700; letter-spacing: .12em; color: var(--mu); margin-bottom: 7px; }
.fls-cal .cgrid { flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(7, 1fr); grid-template-rows: repeat(6, 1fr); gap: 7px; }
.fls-cal .cell { background: var(--in); border: 1px solid var(--bd); border-radius: 9px; padding: 5px 7px; overflow: hidden; cursor: pointer; display: flex; flex-direction: column; gap: 2px; min-height: 0; }
.fls-cal .cell:hover { border-color: var(--mu2); }
.fls-cal .cell.out { opacity: .4; }
.fls-cal .cell.today { border-color: var(--c); }
.fls-cal .cell.sel { border-color: var(--act); box-shadow: 0 0 0 1px var(--act) inset; }
.fls-cal .ch { display: flex; justify-content: space-between; align-items: center; }
.fls-cal .dn { font-size: 13.2px; font-weight: 700; color: var(--tx); }
.fls-cal .cell.today .dn { color: var(--c); }
.fls-cal .cnt { font-family: Consolas, monospace; font-size: 11px; padding: 0 5px; border-radius: 5px; background: var(--act2); color: var(--tx); }
.fls-cal .ev { display: block; font-size: 12px; font-weight: 600; padding: 1px 6px; border-radius: 4px; border-left: 3px solid; border-top: 0; border-right: 0; border-bottom: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fls-cal .more { font-family: Consolas, monospace; font-size: 11.5px; color: var(--mu); }
.fls-mes { padding: 14px 18px; }
.fls-mes .mhead { font-weight: 800; font-size: 14.4px; letter-spacing: .04em; color: var(--c); margin-bottom: 8px; }
.fls-mes .mhead span { font-family: Consolas, monospace; font-weight: 400; font-size: 12px; color: var(--mu2); letter-spacing: 0; }
.fls-mes .mbars { flex: 1; min-height: 0; display: flex; align-items: stretch; gap: 14px; }
.fls-mes .mcol { width: 52px; display: flex; flex-direction: column; align-items: center; cursor: pointer; }
.fls-mes .track { flex: 1; width: 100%; display: flex; align-items: flex-end; justify-content: center; min-height: 0; }
.fls-mes .stack { width: 100%; display: flex; flex-direction: column; align-items: center; min-height: 26px; }
.fls-mes .mn { font-family: Consolas, monospace; font-size: 12px; color: var(--tx); margin-bottom: 3px; }
.fls-mes .stack i { flex: 1; width: 32px; min-height: 3px; border-radius: 7px 7px 0 0; background: var(--c); }
.fls-mes .mcol.on .stack i { background: var(--act); }
.fls-mes .mcol:hover .stack i { filter: brightness(1.2); }
.fls-mes .ml { font-size: 12px; color: var(--mu); margin-top: 5px; }
.fls-prog { padding: 14px 16px 0 16px; }
.fls-prog .phead { display: flex; justify-content: space-between; align-items: center; padding-bottom: 6px; }
.fls-prog .ptt { font-weight: 800; font-size: 14.4px; letter-spacing: .04em; color: var(--c); }
.fls-prog .pc { font-family: Consolas, monospace; font-size: 12.6px; color: var(--mu2); }
.fls-prog .scroll { border: 1px solid var(--bd); border-radius: 12px; margin: 0 0 14px 0; }
.fls-prog td.two { line-height: 1.25; }
.fls-prog .late { color: var(--bad); font-weight: 800; }
.fls-bus { padding: 0; background: transparent; border: 0; }
.fls-bus input { width: 100%; height: 100%; background: var(--in); color: var(--tx); border: 1px solid var(--bd); border-radius: 12px; padding: 0 14px; font-size: 14.4px; outline: none; }
`;
fs.writeFileSync(F + 'style/visual.less', l);
const p = JSON.parse(fs.readFileSync(F + 'pbiviz.json', 'utf8'));
p.visual.version = '1.2.0.0'; p.version = '1.2.0.0';
fs.writeFileSync(F + 'pbiviz.json', JSON.stringify(p, null, 2));
console.log('ok');
