// Parche 30: descargas (Pronostico, Agenda, Sensores) y mensaje claro si el administrador las tiene bloqueadas. Se aplica una sola vez.
process.chdir(require('path').resolve(__dirname, '..').replace(/\\/g, '/'));
const fs = require('fs'); let f, s; const out = {};
const open = x => { f = x; s = (out[f] || fs.readFileSync(f, 'utf8')).replace(/\r\n/g, '\n'); }, save = () => { out[f] = s; };
const r = (a, b, n = 1) => { const k = s.split(a).length - 1; if (k !== n) throw new Error(f + ': hay ' + k + ' de ' + a.slice(0, 90)); s = s.split(a).join(b); };
const FI = 'visuals/FlotaInteractiva/', GD = 'visuals/GemeloDigital/';
if (fs.readFileSync('tools/build.js', 'utf8').includes("'agexp'")) { console.log('ya aplicado'); process.exit(0); }

// ---- archivos compartidos
out[GD + 'src/descarga.ts'] = fs.readFileSync(FI + 'src/descarga.ts', 'utf8');
out[FI + 'src/xlsx.ts'] = fs.readFileSync(GD + 'src/xlsx.ts', 'utf8');

// ---- GemeloDigital
open(GD + 'src/visual.ts');
r('import { PaginaDetalle } from "./pagina_detalle";', 'import { PaginaDetalle } from "./pagina_detalle";\nimport { descargar } from "./descarga";');
{ const i = s.indexOf('    // Power BI guarda el archivo'), j = s.indexOf('    public destroy()'); if (i < 0 || j < 0) throw new Error('bajar');
  s = s.slice(0, i) + '    private bajar(name: string, data: Uint8Array): Promise<boolean> { return descargar(this.host, name, data); }\n\n' + s.slice(j); }
save();
open('tools/gen_gemelo.js');
r("const ok = await bajar(name, new Uint8Array(await blob.arrayBuffer())); status(ok ?", "let ok = false; try { ok = await bajar(name, new Uint8Array(await blob.arrayBuffer())); } catch (e) { status(e.message); return; } status(ok ?");
r("c = sub(c, 'twCostInit(); twSensInit();'", `c = sub(c, "twq('tw-smsg').textContent = ok ? 'Ejemplo descargado.' : 'Descarga cancelada.'; };", "twq('tw-smsg').textContent = ok === true ? 'Ejemplo descargado.' : ok || 'Descarga cancelada.'; };");
c = sub(c, "'text/csv;charset=utf-8');", "'text/csv;charset=utf-8').catch(e => e.message);");
c = sub(c, 'twCostInit(); twSensInit();'`);
save();
open(GD + 'pbiviz.json'); r('1.1.1.0', '1.1.2.0', 2); save();

// ---- FlotaInteractiva
open(FI + 'capabilities.json');
{ const j = JSON.parse(s); j.privileges = [{ name: 'ExportContent', essential: false }]; j.objects.vista.properties.modo.type.enumeration.push({ value: 'agexp', displayName: 'Agenda: exportar' }); s = JSON.stringify(j, null, 4); } save();
open(FI + 'src/settings.ts'); r('{ value: "programa", displayName: "Programa de mantenciones" },', '{ value: "programa", displayName: "Programa de mantenciones" },\n            { value: "agexp", displayName: "Agenda: exportar" },'); save();
open(FI + 'pbiviz.json'); r('1.17.0.0', '1.18.0.0', 2); save();

open(FI + 'src/visual.ts'); out[FI + 'src/visual.bak_v117.ts'] = s;
r('import { Pronostico } from "./pronostico";', 'import { Pronostico } from "./pronostico";\nimport { descargar, csv } from "./descarga";\nimport { XLSX } from "./xlsx";');
r('| "synccl" | "pronostico";', '| "synccl" | "pronostico" | "agexp";');
r('"synccl", "pronostico"].includes(m)', '"synccl", "pronostico", "agexp"].includes(m)', 2);
r('        if (this.mode === "filtros") { this.renderFiltros();', '        if (this.mode === "agexp") { this.renderAgExp(); return; }\n        if (this.mode === "filtros") { this.renderFiltros();');
r('    // ---------------------------------------------------------------- simulador: controles\n', `    // ---------------------------------------------------------------- descargas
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
            this.setHtml(this.root, \`<button type="button" data-a="x">⬇ Exportar a Excel</button><button type="button" data-a="c" title="Archivo de eventos para importar en Outlook o Google Calendar">▦ Calendario para importar (CSV)</button>\`);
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
`);
r(`} else if (a === "dx") this.senClose();`, `} else if (a === "dx") this.senClose();
                else if (a === "exp") this.senExport();
                else if (a === "csv") { const u = this.senU.find(x => x.id === this.senSel); if (u) this.senExport(u); }`);
r('this.pickTimer = window.setTimeout(() => this.pushTag(""), 1500);\n            });', 'this.pickTimer = window.setTimeout(() => this.pushTag(""), 1500);\n            }, (n, d) => this.bajar(n, d));');
save();

open(FI + 'src/xlsx.ts');
r('    write(b: Book, _o?: unknown): Uint8Array {', `    // [nombre, filas, anchos de columna]
    libro(hojas: [string, Cell[][], number[]][]): Uint8Array {
        const b = XLSX.utils.book_new();
        hojas.forEach(([n, a, w]) => { const s = XLSX.utils.aoa_to_sheet(a); s["!cols"] = w.map(v => ({ wch: v })); XLSX.utils.book_append_sheet(b, s, n); });
        return XLSX.write(b);
    },
    write(b: Book, _o?: unknown): Uint8Array {`);
save();

open(FI + 'src/pronostico.ts');
r('import powerbi from "powerbi-visuals-api";', 'import powerbi from "powerbi-visuals-api";\nimport { XLSX } from "./xlsx";');
r('    private t2: number | undefined;\n', '    private t2: number | undefined;\n    private last: { P: Par; R: Res; N: Nodo[]; it: PronItem } | null = null;\n    private dem: (string | number)[][] = [];\n');
r('private onPick: (tag: string) => void) {', 'private onPick: (tag: string) => void, private bajar: (n: string, d: () => Uint8Array) => void) {');
r('`<section class="p hd"><h2>', '`<section class="p hd"><button type="button" id="pr-xls">⬇ Exportar a Excel</button><h2>');
r('        this.q("pr-seed").onclick', '        this.q("pr-xls").onclick = () => this.xls();\n        this.q("pr-seed").onclick');
r('        const pc = (x: number) => R0(x * 100) + " %", cc', '        this.last = { P, R, N, it }; this.dem = [];\n        const pc = (x: number) => R0(x * 100) + " %", cc');
r('        const tot = [3, 6, 12]', '        this.dem = rows.map(x => [x.S.it.sku + " · " + x.S.it.comp, x.S.n, R0(x.p50), R0(x.p90), x.stock]);\n        const tot = [3, 6, 12]');
r('    // demanda de toda la base instalada', `    private xls(): void {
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

    // demanda de toda la base instalada`);
save();

open(FI + 'style/visual.less');
s = s.replace(/\s*$/, '\n') + `
/* ---------- descargas ---------- */
.fls { position: relative; }
.fls-msg { position: absolute; top: 58px; right: 16px; z-index: 50; max-width: 620px; padding: 9px 14px; border-radius: 10px; border: 1px solid var(--act); background: var(--bg); color: var(--tx); font: 600 14px/1.35 "Segoe UI", Arial, sans-serif; box-shadow: 0 6px 18px rgba(0,0,0,.35); }
.fls.fls-agx { flex-direction: row; gap: 10px; background: transparent; border: 0; border-radius: 0; }
.fls-agx button, .fls-pro #pr-xls { height: 42px; padding: 0 14px; border-radius: 18px; border: 1px solid var(--act2b); background: var(--bg); color: var(--tx); font: 700 13.2px "Segoe UI", Arial, sans-serif; white-space: nowrap; cursor: pointer; }
.fls-agx button { flex: 1 1 auto; }
.fls-agx button + button { background: #0c2a55; border-color: #1e4fa8; color: #7dd3fc; }
.fls-agx.light button + button { background: #dbeafe; border-color: #2563eb; color: #1e40af; }
.fls-agx button:hover, .fls-pro #pr-xls:hover { border-color: var(--c); }
.fls-agx .fls-msg { inset: 0; max-width: none; padding: 2px 12px; display: flex; align-items: center; font-size: 12.6px; line-height: 1.2; box-shadow: none; }
.fls-pro .hd #pr-xls { float: right; }
`; save();

// ---- informe
open('tools/build.js');
{ const i = s.indexOf("      const o = { size: 9, radius: 18, bold: true };\n      const v = customV('pronostico'"), j = s.indexOf('      return [...topBar(PG.pro), v, ...bs];'); if (i < 0 || j < 0) throw new Error('pro');
  s = s.slice(0, i) + "      const v = customV('pronostico', 10, 130, 1900, 2930, 3, CV_FIELDS_PRON);\n      v.visual.visualContainerObjects.visualHeader = [{ properties: { show: lit('false') } }];\n      return [...topBar(PG.pro), v];" + s.slice(j + '      return [...topBar(PG.pro), v, ...bs];'.length); }
r("        btn('Exportar a Excel', 1478, 150, 200, 44, 12, { ...o, ...S.util }),\n        btn('Descargar calendario (.ics)', 1688, 150, 214, 44, 13, { ...o, ...S.blue }),\n", "        (() => { const v = withName(padd(customV('agexp', 1448, 150, 446, 44, 12, CV_FIELDS_AG), 0, 0, 0, 0), P3.exp); v.visual.visualContainerObjects.visualHeader = [{ properties: { show: lit('false') } }]; return v; })(),\n");
r("bus: '4b2e1d0c9a8f7e6d5c35' };", "bus: '4b2e1d0c9a8f7e6d5c35', exp: '4b2e1d0c9a8f7e6d5c36' };");
r('[P3.kpi, P3.mes, P3.prog].map(', '[P3.kpi, P3.mes, P3.prog, P3.exp].map('); r('[P3.kpi, P3.mes, P3.cal].map(', '[P3.kpi, P3.mes, P3.cal, P3.exp].map('); r('[P3.kpi, P3.prog].map(', '[P3.kpi, P3.prog, P3.exp].map(');
save();
for (const k in out) fs.writeFileSync(k, out[k]);
console.log('ok', Object.keys(out).length);
