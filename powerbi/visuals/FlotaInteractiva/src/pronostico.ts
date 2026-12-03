"use strict";
// Hoja Pronostico: vida remanente probabilistica y fecha de pedido. Mismas formulas y semilla que el HTML original (fcSimOne, fcSimGamma, fcRun, fcDemand).

import powerbi from "powerbi-visuals-api";
import { XLSX } from "./xlsx";

export interface PronItem { id: number; pn: string; faena: string; comp: string; sku: string; tr: number; base: number; ltP: number; ltS: number; ltF: number; panol: number; cd: number; }
interface Par { abr: number; abrSd: number; load: number; loadSd: number; acc: number; shock: number; lifeSd: number; ns: number; gcv: number; model: string; n: number; H: number; }
interface Res { H: number; bands: Float32Array[]; sr: Float32Array; paths: number[][]; det: number; eff: number; p10: number; p50: number; p90: number; pq: number; pf: (d: number) => number; }
interface Nodo { name: string; lt: number; st: string; avail: boolean; risk: number; dm: number; ds: number; }
interface Ctl { k: string; t: string; mn: number; mx: number; step: number; def: number; f: (v: number) => string; tip: string; mc?: boolean; gm?: boolean; }

const esc = (s: unknown): string => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const es = (v: number, d: number): string => v.toFixed(d).replace(".", ",");
const R0 = (x: number): number => Math.round(x);
const VIO = "var(--vio)";

const CTL: Ctl[] = [
    { k: "abr", t: "Abrasividad media (%)", mn: 80, mx: 220, step: 5, def: 100, f: v => v + " %", tip: "Ritmo de desgaste = abrasividad × carga. 100 % es la condición nominal; 150 % consume la vida del repuesto 1,5 veces más rápido." },
    { k: "abrsd", t: "Variabilidad de la abrasividad (%)", mn: 0, mx: 40, step: 1, def: 15, f: v => v + " %", mc: true, tip: "Desvío relativo día a día, con memoria: un día abrasivo suele seguirse de otros similares." },
    { k: "load", t: "Carga media (%)", mn: 60, mx: 140, step: 5, def: 100, f: v => v + " %", tip: "Carga de la planta respecto de la nominal." },
    { k: "loadsd", t: "Variabilidad de la carga (%)", mn: 0, mx: 30, step: 1, def: 10, f: v => v + " %", mc: true, tip: "Desvío relativo de la carga día a día." },
    { k: "acc", t: "Aceleración del desgaste al final de la vida", mn: 0, mx: 2, step: .1, def: .6, f: v => es(v, 1), tip: "Ritmo × (1 + a × avance³). Cuanto más gastada está la pieza, más rápido se desgasta." },
    { k: "shock", t: "Choques de abrasividad (% por día)", mn: 0, mx: 3, step: .1, def: .5, f: v => es(v, 1) + " %/d", mc: true, tip: "Probabilidad diaria de un tramo de 3 días con ritmo × 2,2 (mineral muy abrasivo o fuera de especificación)." },
    { k: "life", t: "Dispersión de la vida entre repuestos (%)", mn: 0, mx: 25, step: 1, def: 8, f: v => v + " %", tip: "Vida real = vida base × factor aleatorio: dos repuestos iguales no duran lo mismo." },
    { k: "ns", t: "Nivel de servicio (%)", mn: 80, mx: 99, step: 1, def: 90, f: v => v + " %", tip: "90 % significa que el repuesto llega antes de la falla en 9 de cada 10 trayectorias simuladas." },
    { k: "gcv", t: "Dispersión del desgaste diario (cv)", mn: .1, mx: 2, step: .05, def: .6, f: v => es(v, 2), gm: true, tip: "Coeficiente de variación del desgaste de un día. Mayor valor = desgaste más irregular, con saltos grandes ocasionales." }
];
const NOTE: { [k: string]: string } = {
    mc: "Monte Carlo: el ritmo de desgaste cambia por tramos (abrasividad y carga con memoria) y hay choques de mineral abrasivo.",
    gamma: "Proceso Gamma: el desgaste es una suma de incrementos diarios aleatorios, siempre positivos, con media = abrasividad × carga / vida × (1 + a·avance³). La variabilidad viene del parámetro cv y de la dispersión entre repuestos; las variabilidades de abrasividad/carga y los choques (modelo Monte Carlo) no se usan."
};

// ---------------------------------------------------------------- modelo (identico al original)
type Rng = () => number;
const rng = (seed: number): Rng => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const pct = (s: Float32Array, q: number): number => { const i = (s.length - 1) * q, a = Math.floor(i), b = Math.ceil(i); return s[a] + (s[b] - s[a]) * (i - a); };

function gammaDraw(r: Rng, k: number): number {
    const nrm = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185307179586 * r());
    let boost = 1;
    if (k < 1) { boost = Math.pow(1 - r(), 1 / k); k += 1; }
    const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d);
    for (; ;) {
        const x = nrm(), v0 = 1 + c * x;
        if (v0 <= 0) continue;
        const v = v0 * v0 * v0, u = 1 - r();
        if (Math.log(u) < .5 * x * x + d - d * v + d * Math.log(v)) return d * v * boost;
    }
}

function simGamma(r: Rng, tr0: number, base: number, P: Par, Hp: number, cap: number, tr: Float32Array | null): number {
    const lsd = P.lifeSd, z = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185307179586 * r());
    const life = base * Math.exp(lsd * z - lsd * lsd / 2), cv = Math.max(.05, P.gcv), k = 1 / (cv * cv), th = cv * cv, m0 = P.abr * P.load / life;
    let p = Math.pow(Math.max(0, 1 - tr0 / 100), 2 / 3), fail = Infinity;
    if (tr) tr[0] = 100 * (1 - Math.pow(Math.min(p, 1), 1.5));
    for (let t = 1; t <= cap; t++) {
        const mu = m0 * (1 + P.acc * p * p * p), dp = mu * th * gammaDraw(r, k);
        p += dp;
        if (p >= 1) { fail = t - (p - 1) / dp; if (tr) for (let q = t; q <= Hp; q++) tr[q] = 0; break; }
        if (tr && t <= Hp) tr[t] = 100 * (1 - Math.pow(p, 1.5));
    }
    return fail;
}

function simOne(r: Rng, tr0: number, base: number, P: Par, Hp: number, cap: number, tr: Float32Array | null): number {
    if (P.model === "gamma") return simGamma(r, tr0, base, P, Hp, cap, tr);
    const nz = () => (r() + r() + r() + r() - 2) * 1.7320508;
    const life = base * Math.exp(P.lifeSd * nz() - P.lifeSd * P.lifeSd / 2);
    let p = Math.pow(Math.max(0, 1 - tr0 / 100), 2 / 3), xa = 0, xl = 0, shock = 0, fail = Infinity;
    const pa = .9, pl = .7, qa = Math.sqrt(1 - pa * pa), ql = Math.sqrt(1 - pl * pl);
    if (tr) tr[0] = 100 * (1 - Math.pow(Math.min(p, 1), 1.5));
    for (let t = 1; t <= cap; t++) {
        xa = pa * xa + qa * nz(); xl = pl * xl + ql * nz();
        let ai = P.abr * Math.exp(P.abrSd * xa - P.abrSd * P.abrSd / 2);
        const ld = P.load * Math.exp(P.loadSd * xl - P.loadSd * P.loadSd / 2);
        if (shock > 0) { ai *= 2.2; shock--; } else if (r() < P.shock) shock = 3;
        const dp = ai * ld / life * (1 + P.acc * p * p * p);
        p += dp;
        if (p >= 1) { fail = t - (p - 1) / dp; if (tr) for (let k = t; k <= Hp; k++) tr[k] = 0; break; }
        if (tr && t <= Hp) tr[t] = 100 * (1 - Math.pow(p, 1.5));
    }
    return fail;
}

function run(it: PronItem, P: Par, seed: number): Res {
    const n = P.n, H = P.H, r = rng(seed + it.id * 7919), rul = new Float32Array(n), paths: number[][] = [];
    const tr = new Float32Array(H + 1), all = new Float32Array(n * (H + 1));
    for (let j = 0; j < n; j++) { rul[j] = simOne(r, it.tr, it.base, P, H, 730, tr); all.set(tr, j * (H + 1)); if (j < 10) paths.push(Array.from(tr)); }
    const Q = [.1, .25, .5, .75, .9], bands = Q.map(() => new Float32Array(H + 1)), col = new Float32Array(n);
    for (let d = 0; d <= H; d++) { for (let j = 0; j < n; j++) col[j] = all[j * (H + 1) + d]; col.sort(); Q.forEach((q, k) => { bands[k][d] = pct(col, q); }); }
    const sr = Float32Array.from(rul).sort();
    const eff = Math.max(5, it.base / (P.abr * P.load)), det = eff * (1 - Math.pow(Math.max(0, 1 - it.tr / 100), 2 / 3));
    const pf = (d: number) => { let lo = 0, hi = n; while (lo < hi) { const m = (lo + hi) >> 1; if (sr[m] <= d) lo = m + 1; else hi = m; } return lo / n; };
    return { H, bands, sr, paths, det, eff, p10: pct(sr, .1), p50: pct(sr, .5), p90: pct(sr, .9), pq: pct(sr, (100 - P.ns) / 100), pf };
}

const fecha = (d: number, y = true): string => {
    if (!isFinite(d)) return "—";
    const t = new Date(Date.now() + d * 864e5).toLocaleDateString("es-CL", { day: "2-digit", month: "short", year: "numeric" }).replace(/\./g, "").replace(/-| de /g, " ");
    return y ? t : t.slice(0, 6);
};
const dias = (x: number): string => isFinite(x) ? R0(x) + " d" : "> 730 d";
const T = (x: number, y: number, t: string, an: string, c = "var(--mu)", fs = 15): string => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${an}" font-size="${fs}" fill="${c}" class="h">${t}</text>`;
const L = (x1: number, y1: number, x2: number, y2: number, st: string): string => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" ${st}/>`;

export class Pronostico {
    private items: PronItem[] = [];
    private item: PronItem | null = null;
    private seg = "";
    private sig = "";
    private seed = 20261102;
    private val: { [k: string]: number } = {};
    private model = "mc";
    private n = 1000;
    private H = 180;
    private t1: number | undefined;
    private t2: number | undefined;
    private last: { P: Par; R: Res; N: Nodo[]; it: PronItem } | null = null;
    private dem: (string | number)[][] = [];

    constructor(private root: HTMLElement, private setHtml: (el: Element, html: string) => void, private onPick: (tag: string) => void, private bajar: (n: string, d: () => Uint8Array) => void) {
        CTL.forEach(c => { this.val[c.k] = c.def; });
    }

    public destroy(): void { window.clearTimeout(this.t1); window.clearTimeout(this.t2); }

    // devuelve si el tema es claro; undefined si faltan datos
    public update(dv: powerbi.DataView | undefined): boolean | undefined {
        const t = dv && dv.table;
        if (!t || !t.rows || !t.rows.length) return undefined;
        const ix: { [k: string]: number } = {};
        t.columns.forEach((c, i) => { if (c.roles) for (const r of Object.keys(c.roles)) if (c.roles[r]) ix[r] = i; });
        const g = (r: powerbi.DataViewTableRow, k: string): unknown => ix[k] === undefined ? "" : r[ix[k]];
        const N = (v: unknown): number => { const x = Number(v); return isFinite(x) ? x : 0; };
        const its: PronItem[] = t.rows.map(r => ({
            id: N(g(r, "snId")), pn: String(g(r, "tag")), faena: String(g(r, "faena")), comp: String(g(r, "componente")), sku: String(g(r, "sku")), tr: N(g(r, "tr")), base: N(g(r, "dias")) || 1,
            ltP: N(g(r, "ltPanol")), ltS: N(g(r, "ltCD")), ltF: N(g(r, "ltFab")), panol: N(g(r, "stockPanol")), cd: N(g(r, "stockCD"))
        })).sort((a, b) => a.id - b.id);
        const sig = JSON.stringify(its), seg = String(g(t.rows[0], "seg") || "");
        let redo = false;
        if (sig !== this.sig) {
            this.sig = sig; this.items = its; redo = true;
            const cur = this.item;
            this.item = (cur && its.find(x => x.id === cur.id)) || its[0];
            this.build();
        }
        // equipo elegido en otra hoja
        if (seg !== this.seg) {
            this.seg = seg;
            const s = its.find(x => x.pn === seg);
            if (s && (!this.item || s.id !== this.item.id)) { this.item = s; this.sel("pr-item").value = String(s.id); redo = true; }
        }
        if (redo) this.render();
        return String(g(t.rows[0], "tema")).toLowerCase() === "claro";
    }

    private q(id: string): HTMLElement { return this.root.querySelector("#" + id) as HTMLElement; }
    private sel(id: string): HTMLSelectElement { return this.q(id) as HTMLSelectElement; }
    private par(): Par {
        const v = this.val;
        return { abr: v.abr / 100, abrSd: v.abrsd / 100, load: v.load / 100, loadSd: v.loadsd / 100, acc: v.acc, shock: v.shock / 100, lifeSd: v.life / 100, ns: v.ns, gcv: v.gcv, model: this.model, n: this.n, H: this.H };
    }

    private build(): void {
        const opt = (v: string | number, t: string, on: boolean) => `<option value="${esc(v)}"${on ? " selected" : ""}>${esc(t)}</option>`;
        const ttl = (i: string, t: string, x = "") => `<h3><i>${i}</i> ${t} ${x}</h3>`;
        const it = this.item as PronItem;
        this.setHtml(this.root,
            `<section class="p hd"><button type="button" id="pr-xls">⬇ Exportar a Excel</button><h2><i>◢</i> Pronóstico de vida remanente y fecha de pedido</h2><p>Modelo no lineal con incertidumbre: se simulan miles de trayectorias de desgaste con abrasividad y carga que varían en el tiempo, y se obtiene un rango de fechas, no un solo número. <em>Prototipo con datos sintéticos.</em></p>` +
            `<div class="it"><label for="pr-item">EQUIPO:</label><select id="pr-item">${this.items.map(x => opt(x.id, `${x.pn} · ${x.faena} · ${x.comp} · TR ${x.tr}%`, x.id === it.id)).join("")}</select></div><div id="pr-ctx" class="ctx"></div></section>` +
            `<section class="p">${ttl("☰", "Supuestos del pronóstico", "<small>(cada cambio recalcula)</small>")}<div class="sl">` +
            CTL.map(c => `<div data-c="${c.k}"><label title="${esc(c.tip)}"><span>${c.t}</span><output>${c.f(this.val[c.k])}</output></label><input type="range" min="${c.mn}" max="${c.mx}" step="${c.step}" value="${this.val[c.k]}" aria-label="${c.t}"></div>`).join("") +
            `</div><p id="pr-note" class="nt"></p><div class="op"><label>Modelo <select id="pr-model">${opt("mc", "Monte Carlo (ritmo variable)", this.model === "mc")}${opt("gamma", "Proceso Gamma (desgaste acumulado)", this.model === "gamma")}</select></label>` +
            `<label>Simulaciones <select id="pr-n">${[500, 1000, 2000, 5000].map(v => opt(v, String(v), v === this.n)).join("")}</select></label><label>Horizonte del gráfico <select id="pr-h">${[90, 180, 365].map(v => opt(v, v + " días", v === this.H)).join("")}</select></label>` +
            `<button type="button" id="pr-seed">⚄ Nueva muestra aleatoria</button><button type="button" id="pr-def">Valores por defecto</button></div></section>` +
            `<section class="k" id="pr-kpi"></section>` +
            `<section class="p">${ttl("∿", "Tiempo restante (TR) pronosticado", "<b class=\"bd\">banda P10–P90</b>")}<div class="g" id="pr-fan"></div><div class="two"><div class="g"><h4>Distribución de la vida remanente (días)</h4><div id="pr-hist"></div></div><div class="g"><h4>Probabilidad acumulada de falla</h4><div id="pr-cdf"></div></div></div></section>` +
            `<section class="p">${ttl("▣", "Cuándo pedir el repuesto, según el nodo")}<div class="rc" id="pr-reco"></div><table><thead><tr><th>Nodo</th><th class="r">Stock</th><th class="r">Lead time</th><th class="r">Riesgo si se pide hoy</th><th>Pedir antes del (modelo)</th><th>Pedir antes del (regla simple)</th></tr></thead><tbody id="pr-nod"></tbody></table><p class="nt">«Riesgo si se pide hoy» es la probabilidad de que el repuesto falle antes de que llegue desde ese nodo. La regla simple usa solo el valor medio, sin incertidumbre.</p></section>` +
            `<section class="p">${ttl("▤", "Demanda esperada de repuestos de toda la base instalada", "<small id=\"pr-dmsg\"></small>")}<div class="three" id="pr-dsum"></div><table><thead><tr><th>Repuesto</th><th class="r">Equipos</th><th class="r">Demanda 90 d (P50)</th><th class="r">Demanda 90 d (P90)</th><th class="r">Stock pañol + Santiago</th><th class="c">Estado</th></tr></thead><tbody id="pr-dem"></tbody></table></section>` +
            `<div class="two"><section class="p tx">${ttl("", "Por qué no es una regla lineal")}<ul><li>El TR cae lento al inicio y rápido al final, y el ritmo de desgaste se acelera cuando la pieza está muy gastada.</li><li>Abrasividad y carga se multiplican, y cambian por tramos del tiempo, con episodios de mineral muy abrasivo.</li><li>Cada repuesto dura distinto, así que el resultado correcto es un rango con probabilidades.</li><li>Una regla con un solo valor medio sobrestima la vida de los casos desfavorables, justo los que importan para no quedarse sin repuesto.</li></ul></section>` +
            `<section class="p tx">${ttl("", "Cómo se reemplaza por un modelo con datos reales")}<ul><li>Historial de horas operadas y fechas de cambio de cada repuesto, con inspecciones de desgaste.</li><li>Series de sensores (historiador o SCADA) y eventos de falla; el residuo real − gemelo como variable predictora.</li><li>Estimar los parámetros del proceso Gamma por máxima verosimilitud con las inspecciones de desgaste; modelos de supervivencia (Weibull/Cox) o gradient boosting para la vida remanente; demanda intermitente (Croston/TSB) para el consumo.</li><li>Validar cortando por fecha y comparar siempre contra la regla simple actual.</li></ul></section></div>`);
        this.sel("pr-item").onchange = () => { const x = this.items.find(i => i.id === Number(this.sel("pr-item").value)); if (x) { this.item = x; this.render(); this.onPick(x.pn); } };
        this.sel("pr-model").onchange = () => { this.model = this.sel("pr-model").value; this.ui(); this.render(); };
        this.sel("pr-n").onchange = () => { this.n = Number(this.sel("pr-n").value); this.render(); };
        this.sel("pr-h").onchange = () => { this.H = Number(this.sel("pr-h").value); this.render(); };
        this.q("pr-xls").onclick = () => this.xls();
        this.q("pr-seed").onclick = () => { this.seed = window.crypto.getRandomValues(new Uint32Array(1))[0] % 1000000000; this.render(); };
        this.q("pr-def").onclick = () => {
            CTL.forEach(c => { this.val[c.k] = c.def; });
            this.model = "mc"; this.n = 1000; this.H = 180;
            this.sel("pr-model").value = "mc"; this.sel("pr-n").value = "1000"; this.sel("pr-h").value = "180";
            this.ui(); this.render();
        };
        CTL.forEach(c => {
            const inp = this.root.querySelector(`[data-c="${c.k}"] input`) as HTMLInputElement;
            inp.oninput = () => { this.val[c.k] = Number(inp.value); this.ui(); window.clearTimeout(this.t1); this.t1 = window.setTimeout(() => this.render(), 160); };
        });
        this.ui();
    }

    private ui(): void {
        const gm = this.model === "gamma";
        CTL.forEach(c => {
            const b = this.root.querySelector(`[data-c="${c.k}"]`) as HTMLElement, i = b.querySelector("input") as HTMLInputElement, v = this.val[c.k];
            if (Number(i.value) !== v) i.value = String(v);
            i.style.setProperty("--pc", ((v - c.mn) / (c.mx - c.mn) * 100).toFixed(1) + "%");
            (b.querySelector("output") as HTMLElement).textContent = c.f(v);
            b.style.display = c.gm && !gm ? "none" : "";
            b.classList.toggle("off", !!c.mc && gm);
            i.disabled = !!c.mc && gm;
        });
        this.q("pr-note").textContent = NOTE[this.model];
    }

    private nodos(it: PronItem, R: Res): Nodo[] {
        const a: Array<[string, number | null, number, string]> = [["Pañol Faena", it.panol, it.ltP, it.panol + " un"], ["CD FLS Santiago", it.cd, it.ltS, it.cd + " un"], ["Planta / Fábrica FLS", null, it.ltF, "bajo pedido"]];
        return a.map(([name, n, lt, st]) => ({ name, lt, st, avail: n === null || n > 0, risk: R.pf(lt), dm: R.pq - lt, ds: R.det - lt }));
    }

    private render(): void {
        const it = this.item;
        if (!it) return;
        const P = this.par(), R = run(it, P, this.seed), N = this.nodos(it, R), best = N.find(x => x.avail) as Nodo, ord = R.pq - best.lt;
        this.last = { P, R, N, it }; this.dem = [];
        const pc = (x: number) => R0(x * 100) + " %", cc = (x: number) => x >= .5 ? "bad" : x >= .15 ? "w" : "ok", dd = (d: number) => d < 30 ? "bad" : d < 90 ? "w" : "ok";
        const k = (l: string, v: string, s: string, c: string, tip = "") => `<div title="${esc(tip)}"><span>${l}</span><b style="color:var(--${c})">${v}</b><small>${s}</small></div>`;
        this.setHtml(this.q("pr-kpi"),
            k("Vida remanente P10", dias(R.p10), fecha(R.p10), dd(R.p10), "Escenario desfavorable: 10 % de las trayectorias fallan antes. Es la fecha que conviene usar para no quedarse sin repuesto.") +
            k("Vida remanente P50", dias(R.p50), fecha(R.p50), dd(R.p50), "Escenario central: la mitad falla antes y la mitad después.") +
            k("Vida remanente P90", dias(R.p90), fecha(R.p90), dd(R.p90), "Escenario favorable: 90 % de las trayectorias fallan antes.") +
            k("Regla simple", dias(R.det), fecha(R.det), dd(R.det), "Días efectivos × (1 − (1 − TR)^(2/3)): el cálculo del simulador, sin variabilidad ni aceleración.") +
            [30, 60, 90].map(d => k(`Falla en ${d} días`, pc(R.pf(d)), "probabilidad", cc(R.pf(d)))).join("") +
            k("Pedir antes del", ord <= 0 ? "YA" : fecha(ord), best.name + " · nivel " + P.ns + " %", ord <= 0 ? "bad" : ord < 15 ? "w" : "ok"));
        this.setHtml(this.q("pr-fan"), this.fan(it, R, best));
        this.setHtml(this.q("pr-hist"), this.hist(R));
        this.setHtml(this.q("pr-cdf"), this.cdf(R, N));
        const gap = R.det - R.p10;
        this.setHtml(this.q("pr-reco"), ord <= 0
            ? `<b>Pedir ya.</b> Con un nivel de servicio de ${P.ns} %, la vida remanente prudente (${dias(R.pq)}) ya es menor que el lead time de ${best.name} (${best.lt} d). Riesgo de quedar sin repuesto si se pide hoy: ${pc(best.risk)}.`
            : `<b>Solicitar a ${best.name} antes del ${fecha(ord)}</b> (en ${R0(ord)} días; lead time ${best.lt} d, ${best.st}). Con este nivel de servicio el repuesto llegaría antes de la falla en ${P.ns} % de las trayectorias. La regla simple sugeriría ${R0(R.det - best.lt)} días: ${gap > 0 ? `es ${R0(gap)} días más optimista que el escenario prudente (P10)` : "coincide con el escenario prudente"}.`);
        const f = (d: number) => d <= 0 ? `<span style="color:var(--bad)">YA (atrasado ${R0(-d)} d)</span>` : `${fecha(d)} <span class="m">(${R0(d)} d)</span>`;
        this.setHtmlRows("pr-nod", N.map(n => `<tr class="${n === best ? "on" : ""}"><td>${n.name}${n === best ? " <span class=\"pl\" style=\"--e:var(--ok)\">recomendado</span>" : ""}${n.avail ? "" : " <span class=\"pl\" style=\"--e:var(--bad)\">sin stock</span>"}</td><td class="r">${n.st}</td><td class="r">${n.lt} d</td><td class="r" style="color:var(--${cc(n.risk)})">${pc(n.risk)}</td><td>${f(n.dm)}</td><td>${f(n.ds)}</td></tr>`).join(""));
        this.q("pr-ctx").textContent = `${it.pn} · ${it.faena} · ${it.comp} · TR actual ${it.tr}% · vida base ${it.base} d · modelo ${P.model === "gamma" ? "Proceso Gamma" : "Monte Carlo"}`;
        this.q("pr-dmsg").textContent = "calculando…";
        window.clearTimeout(this.t2);
        this.t2 = window.setTimeout(() => this.demand(P), 30);
    }

    // las filas de tabla necesitan analizarse dentro de una tabla
    private setHtmlRows(id: string, rows: string): void {
        const d = document.createElement("div");
        this.setHtml(d, `<table><tbody>${rows}</tbody></table>`);
        this.q(id).replaceChildren(...Array.from(d.querySelectorAll("tr")));
    }

    private fan(it: PronItem, R: Res, best: Nodo): string {
        const W = 1810, Hh = 560, X0 = 72, X1 = W - 40, Y0 = 18, Y1 = Hh - 58, H = R.H, px = (d: number) => X0 + d / H * (X1 - X0), py = (v: number) => Y1 - v / 100 * (Y1 - Y0);
        const pts = (a: ArrayLike<number>) => Array.from(a).map((v, d) => px(d).toFixed(1) + "," + py(v).toFixed(1));
        const poly = (lo: number, hi: number) => pts(R.bands[lo]).join(" ") + " " + pts(R.bands[hi]).reverse().join(" ");
        let s = "";
        [0, 25, 50, 75, 100].forEach(v => { s += L(X0, py(v), X1, py(v), "stroke=\"var(--bd)\" stroke-width=\"1.5\"") + T(X0 - 12, py(v) + 5, v + "%", "end"); });
        for (let k = 0; k <= 6; k++) { const d = R0(H * k / 6); s += T(px(d), Y1 + 24, d + " d", "middle") + T(px(d), Y1 + 44, fecha(d, false), "middle", "var(--mu2)", 13.5); }
        s += `<polygon points="${poly(0, 4)}" fill="var(--c)" opacity=".16"/><polygon points="${poly(1, 3)}" fill="var(--c)" opacity=".28"/>`;
        R.paths.forEach(p => { s += `<polyline points="${pts(p).join(" ")}" fill="none" stroke="var(--c)" stroke-width="1.2" opacity=".3"/>`; });
        s += `<polyline points="${pts(R.bands[2]).join(" ")}" fill="none" stroke="var(--c)" stroke-width="4.5"/>`;
        const p0 = Math.pow(Math.max(0, 1 - it.tr / 100), 2 / 3), ds: number[] = [];
        for (let d = 0; d <= H; d++) ds.push(100 * (1 - Math.pow(Math.min(1, p0 + d / R.eff), 1.5)));
        s += `<polyline points="${pts(ds).join(" ")}" fill="none" stroke="var(--act)" stroke-width="4" stroke-dasharray="14 9"/>`;
        const vl = (d: number, c: string, t: string, y: number) => d <= H ? L(px(d), Y0, px(d), Y1, `stroke="${c}" stroke-width="2" stroke-dasharray="9 7" opacity=".9"`) + T(px(d) + (px(d) > X1 - 150 ? -8 : 8), Y0 + y, t, px(d) > X1 - 150 ? "end" : "start", c, 16) : "";
        s += vl(R.p10, "var(--bad)", "P10 falla", 18) + vl(R.p50, "var(--w)", "P50 falla", 42) + vl(R.p90, "var(--ok)", "P90 falla", 66) + vl(Math.max(0, R.pq - best.lt), VIO, "pedir (" + best.name.split(" ")[0] + ")", 90);
        const lx = X1 - 340, ly = Y0 + 110;
        s += `<rect x="${lx}" y="${ly}" width="330" height="104" rx="12" fill="var(--bg)" stroke="var(--bd)" opacity=".92"/>` + L(lx + 18, ly + 26, lx + 62, ly + 26, "stroke=\"var(--c)\" stroke-width=\"4.5\"") + T(lx + 76, ly + 31, "Mediana del modelo", "start", "var(--tx)") +
            `<rect x="${lx + 18}" y="${ly + 44}" width="44" height="16" fill="var(--c)" opacity=".35"/>` + T(lx + 76, ly + 57, "Bandas P25–P75 y P10–P90", "start", "var(--tx)") + L(lx + 18, ly + 78, lx + 62, ly + 78, "stroke=\"var(--act)\" stroke-width=\"4\" stroke-dasharray=\"12 6\"") + T(lx + 76, ly + 83, "Regla simple (valor medio)", "start", "var(--tx)");
        return `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Tiempo restante pronosticado">${s}</svg>`;
    }

    private hist(R: Res): string {
        const X0 = 40, X1 = 830, Y0 = 18, Y1 = 350, hi = Math.max(Math.min(R.p90, 730) * 1.25, R.det * 1.1, 30), nb = 28, bins: number[] = new Array(nb).fill(0);
        for (const v of R.sr) bins[Math.min(nb - 1, Math.floor(Math.max(0, v) / hi * nb))]++;
        const mx = Math.max(...bins), px = (d: number) => X0 + d / hi * (X1 - X0);
        let s = L(X0, Y1, X1, Y1, "stroke=\"var(--bd)\" stroke-width=\"1.5\"");
        bins.forEach((c, i) => { const w = (X1 - X0) / nb, hh = c / mx * (Y1 - Y0 - 30); s += `<rect x="${(X0 + i * w).toFixed(1)}" y="${(Y1 - hh).toFixed(1)}" width="${(w - 2).toFixed(1)}" height="${hh.toFixed(1)}" fill="var(--c)" opacity=".6"/>`; });
        [0, .25, .5, .75, 1].forEach(f => { s += T(X0 + f * (X1 - X0), Y1 + 24, R0(hi * f) + " d", "middle"); });
        const v = (d: number, c: string, t: string, y: number) => d <= hi ? L(px(d), Y0, px(d), Y1, `stroke="${c}" stroke-width="2" stroke-dasharray="9 7"`) + T(px(d) + (px(d) > X1 - 90 ? -6 : 6), Y0 + y, t, px(d) > X1 - 90 ? "end" : "start", c) : "";
        s += v(R.p10, "var(--bad)", "P10 " + R0(R.p10), 10) + v(R.p50, "var(--w)", "P50 " + R0(R.p50), 32) + v(R.p90, "var(--ok)", "P90 " + R0(R.p90), 54) + v(R.det, "var(--act)", "simple " + R0(R.det), 76);
        return `<svg viewBox="0 0 870 385" role="img" aria-label="Distribución de la vida remanente">${s}</svg>`;
    }

    private cdf(R: Res, N: Nodo[]): string {
        const X0 = 66, X1 = 830, Y0 = 18, Y1 = 350, hi = Math.max(Math.min(R.p90, 730) * 1.25, 120), px = (d: number) => X0 + d / hi * (X1 - X0), py = (p: number) => Y1 - p * (Y1 - Y0);
        let s = "", pts = "";
        [0, .25, .5, .75, 1].forEach(p => { s += L(X0, py(p), X1, py(p), "stroke=\"var(--bd)\" stroke-width=\"1.5\"") + T(X0 - 10, py(p) + 5, R0(p * 100) + "%", "end") + T(X0 + p * (X1 - X0), Y1 + 24, R0(hi * p) + " d", "middle"); });
        N.forEach(n => { if (n.lt <= hi) s += L(px(n.lt), Y0, px(n.lt), Y1, `stroke="${VIO}" stroke-width="2" stroke-dasharray="4 6" opacity=".8"`); });
        for (let i = 0; i <= 160; i++) { const d = hi * i / 160; pts += px(d).toFixed(1) + "," + py(R.pf(d)).toFixed(1) + " "; }
        s += `<polyline points="${pts}" fill="none" stroke="var(--c)" stroke-width="4"/>`;
        [30, 60, 90].forEach(d => { const p = R.pf(d), up = p > .85; s += `<circle cx="${px(d).toFixed(1)}" cy="${py(p).toFixed(1)}" r="7" fill="var(--${p >= .5 ? "bad" : p >= .15 ? "w" : "ok"})"/>` + T(px(d) + (up ? 10 : 0), py(p) + (up ? 28 : -14), d + " d: " + R0(p * 100) + "%", up ? "start" : "middle"); });
        s += T(X1, Y1 - 12, "líneas violetas: lead time de cada nodo", "end", VIO, 14);
        return `<svg viewBox="0 0 870 385" role="img" aria-label="Probabilidad acumulada de falla">${s}</svg>`;
    }

    private xls(): void {
        if (!this.last) return;
        if (!this.dem.length) { window.clearTimeout(this.t2); this.demand(this.last.P); }
        const { P, R, N, it } = this.last, r1 = (x: number) => isFinite(x) ? +x.toFixed(1) : "> 730", p = (v: number) => +(v * 100).toFixed(2), pf = (v: number) => ({ v, z: "0.0%" });
        const v = (t: string, x: number) => [t, r1(x), fecha(x)];
        const res = [["Pronóstico de vida remanente (prototipo con datos sintéticos)"], ["Equipo", it.pn + " · " + it.faena], ["Repuesto", it.sku + " · " + it.comp], ["TR actual (%)", it.tr], ["Vida base (días)", it.base], ["Modelo", P.model === "gamma" ? "Proceso Gamma (cv " + P.gcv + ")" : "Monte Carlo"], ["Fecha de cálculo", new Date().toLocaleString("es-CL")], [],
            v("Vida remanente P10 (días)", R.p10), v("Vida remanente P50 (días)", R.p50), v("Vida remanente P90 (días)", R.p90), v("Regla simple (días)", R.det), ...[30, 60, 90].map(d => ["Probabilidad de falla a " + d + " días", pf(R.pf(d))]), [], ["Supuestos"],
            ["Abrasividad media (%)", p(P.abr)], ["Variabilidad de la abrasividad (%)", p(P.abrSd)], ["Carga media (%)", p(P.load)], ["Variabilidad de la carga (%)", p(P.loadSd)], ["Aceleración del desgaste", P.acc], ["Choques de abrasividad (% por día)", p(P.shock)], ["Dispersión de la vida (%)", p(P.lifeSd)], ["Nivel de servicio (%)", P.ns], ["Simulaciones", P.n]];
        const per: (string | number)[][] = [["Día", "Fecha", "TR P10 (%)", "TR P25 (%)", "TR P50 (%)", "TR P75 (%)", "TR P90 (%)"]];
        for (let d = 0; d <= R.H; d++) per.push([d, fecha(d), ...R.bands.map(b => r1(b[d]))]);
        const nod = [["Nodo", "Stock", "Lead time (d)", "Riesgo si se pide hoy", "Pedir antes del (modelo)", "Pedir antes del (regla simple)"], ...N.map(n => [n.name, n.st, n.lt, pf(n.risk), n.dm <= 0 ? "YA" : fecha(n.dm), n.ds <= 0 ? "YA" : fecha(n.ds)])];
        const dem = [["Repuesto", "Equipos", "Demanda 90 d P50", "Demanda 90 d P90", "Stock pañol + Santiago"], ...this.dem];
        this.bajar("Pronostico_" + it.pn + "_" + new Date().toISOString().slice(0, 10) + ".xlsx", () => XLSX.libro([["Resumen", res, [40, 24, 16]], ["Percentiles", per, [8, 16, 12, 12, 12, 12, 12]], ["Nodos", nod, [24, 12, 14, 20, 24, 28]], ["Demanda", dem, [46, 10, 18, 18, 22]]]));
    }

    // demanda de toda la base instalada: cada equipo se simula con los mismos supuestos
    private demand(P: Par): void {
        const ns = Math.min(150, Math.max(80, R0(P.n / 8))), NB = 12, fleet = new Uint16Array(ns * NB), r = rng(this.seed + 4242);
        const skus = new Map<string, { it: PronItem; n: number; c: Uint16Array }>();
        this.items.forEach(it => {
            let S = skus.get(it.sku);
            if (!S) { S = { it, n: 0, c: new Uint16Array(ns * NB) }; skus.set(it.sku, S); }
            S.n++;
            for (let j = 0; j < ns; j++) { const f = simOne(r, it.tr, it.base, P, 0, 360, null); if (f < 360) { const b = Math.floor(f / 30); S.c[j * NB + b]++; fleet[j * NB + b]++; } }
        });
        const cum = (a: Uint16Array, bins: number) => { const o = new Float32Array(ns); for (let j = 0; j < ns; j++) { let s = 0; for (let b = 0; b < bins; b++) s += a[j * NB + b]; o[j] = s; } return o.sort(); };
        const rows = [...skus.values()].map(S => { const c = cum(S.c, 3); return { S, p50: pct(c, .5), p90: pct(c, .9), stock: S.it.panol + S.it.cd }; }).sort((a, b) => b.p90 - a.p90 || b.p50 - a.p50);
        this.dem = rows.map(x => [x.S.it.sku + " · " + x.S.it.comp, x.S.n, R0(x.p50), R0(x.p90), x.stock]);
        const tot = [3, 6, 12].map(b => { const c = cum(fleet, b); return [pct(c, .5), pct(c, .9)]; });
        this.setHtml(this.q("pr-dsum"), ["próximos 90 días", "próximos 180 días", "próximos 12 meses"].map((l, i) => `<div><span>Cambios esperados · ${l}</span><b>${R0(tot[i][0])}</b> <small>P50 · P90: ${R0(tot[i][1])} cambios</small></div>`).join(""));
        this.setHtmlRows("pr-dem", rows.slice(0, 10).map(x => {
            const bad = x.p90 > x.stock, w = !bad && x.p50 > x.stock * .6;
            return `<tr><td>${esc(x.S.it.sku)} · ${esc(x.S.it.comp)}</td><td class="r">${x.S.n}</td><td class="r">${R0(x.p50)}</td><td class="r">${R0(x.p90)}</td><td class="r">${x.stock}</td><td class="c"><span class="pl" style="--e:var(--${bad ? "bad" : w ? "w" : "ok"})">${bad ? "Riesgo de quiebre" : w ? "Ajustado" : "Cubierto"}</span></td></tr>`;
        }).join(""));
        this.q("pr-dmsg").textContent = `(${ns} simulaciones por equipo, ${this.items.length} equipos; se muestran los ${Math.min(10, rows.length)} repuestos con mayor demanda)`;
    }
}
