// Visual propio v1.4: controles del Simulador (equipo, repuesto, escenario y fichas de parametros) con tema
const fs = require('fs');
const F = (require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/visuals/FlotaInteractiva/');
let ts = fs.readFileSync(F + 'src/visual.ts', 'utf8');
if (ts.includes('renderSimCtl')) { console.log('ya aplicado'); process.exit(0); }
const rep = (a, b) => { if (!ts.includes(a)) { console.log('NO ENCONTRADO (ts):', a.slice(0, 80)); process.exit(1); } ts = ts.replace(a, b); };

rep('"buscar" | "filtros";\n', '"buscar" | "filtros" | "simctl" | "simabr" | "simcar" | "simavc";\n');
rep('"programa", "buscar", "filtros"].includes(m) ? m : "mapa")', '"programa", "buscar", "filtros", "simctl", "simabr", "simcar", "simavc"].includes(m) ? m : "mapa")');
rep('const agMode = ["calendario", "meses", "programa", "buscar", "filtros"].includes(m);', 'const agMode = ["calendario", "meses", "programa", "buscar", "filtros", "simctl", "simabr", "simcar", "simavc"].includes(m);');
rep('        if (this.mode === "filtros") {', '        if (this.mode === "simctl") { this.renderSimCtl(); this.root.classList.toggle("light", this.light); return; }\n        if (this.mode === "simabr" || this.mode === "simcar" || this.mode === "simavc") { this.renderChips(); this.root.classList.toggle("light", this.light); return; }\n        if (this.mode === "filtros") {');
rep('    private optSig = "";', '    private optSig = "";\n    private sEq = "";\n    private sRp = "";\n    private sEsc = "A";\n    private sChip: number | null = null;\n    private eqParts = new Map<string, Set<string>>();\n    private sSig = "";');

const fn = `
    // ---------------------------------------------------------------- simulador: controles
    private basicF(table: string, column: string, v: string | number): any {
        return { $schema: "ht" + "tp://powerbi.com/product/schema#basic", target: { table, column }, filterType: 1, operator: "In", values: [v] };
    }
    private pushFilters(fl: any[]): void {
        this.host.applyJsonFilter(null as any, "general", "filter", 1 as any);
        if (fl.length) this.host.applyJsonFilter(fl as any, "general", "filter", 0 as any);
    }

    private renderSimCtl(): void {
        this.rows.forEach(r => { const s = this.eqParts.get(r.equipo) || new Set<string>(); s.add(r.repuesto); this.eqParts.set(r.equipo, s); });
        const eqs = [...this.eqParts.keys()];
        if (!this.sEq && eqs.length) { this.sEq = eqs[0]; this.sRp = [...(this.eqParts.get(eqs[0]) as Set<string>)].sort()[0]; }
        const sig = eqs.join("|") + "#" + this.sEq + "#" + this.sRp + "#" + this.sEsc + "#" + this.light;
        if (sig === this.sSig && this.builtMode === "simctl") return;
        this.sSig = sig;
        this.builtMode = "simctl";
        this.root.className = "fls fls-sim" + (this.light ? " light" : "");
        const parts = [...((this.eqParts.get(this.sEq) as Set<string>) || new Set<string>())].sort();
        const EC: Array<[string, string, string]> = [["A", "A (Pañol Local)", "ok"], ["B", "B (CD Santiago)", "w"], ["C", "C (Sin Stock / Fábrica)", "bad"]];
        this.setHtml(this.root,
            \`<span class="lb"><i>▮</i> EQUIPO:</span><span class="sel"><select id="fls-seq">\${eqs.map(e => \`<option\${e === this.sEq ? " selected" : ""}>\${esc(e)}</option>\`).join("")}</select></span>\` +
            \`<span class="lb"><i>⚙</i> REPUESTO:</span><span class="sel wide"><select id="fls-srp">\${parts.map(p => \`<option\${p === this.sRp ? " selected" : ""}>\${esc(p)}</option>\`).join("")}</select></span>\` +
            \`<span class="sp"></span><span class="lb mu">Escenario Stock:</span>\` +
            EC.map(([k, t, c]) => \`<button class="ech\${k === this.sEsc ? " on" : ""}" data-e="\${k}" style="--ec:var(--\${c})">\${t}</button>\`).join(""));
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
        this.setHtml(this.root, cfg.v.map(v => \`<button class="chp\${v === cur ? " on" : ""}" data-v="\${v}">\${v} %</button>\`).join(""));
        this.root.onclick = (ev: MouseEvent) => {
            const b = (ev.target as Element).closest("button[data-v]") as HTMLElement | null;
            if (!b) return;
            const v = Number(b.getAttribute("data-v"));
            this.sChip = v === cfg.d ? null : v;
            this.pushFilters(this.sChip === null ? [] : [this.basicF(cfg.t, cfg.c, v)]);
            this.renderChips();
        };
    }

    private renderFiltros(): void {`;
rep('\n    private renderFiltros(): void {', fn);
fs.writeFileSync(F + 'src/visual.ts', ts);

let c = fs.readFileSync(F + 'capabilities.json', 'utf8');
c = c.replace('{ "value": "filtros", "displayName": "Filtros de agenda" }', '{ "value": "filtros", "displayName": "Filtros de agenda" },\n' + [['simctl', 'Simulador: controles'], ['simabr', 'Simulador: abrasividad'], ['simcar', 'Simulador: carga'], ['simavc', 'Simulador: avance']].map(([v, d]) => `                            { "value": "${v}", "displayName": "${d}" }`).join(',\n'));
fs.writeFileSync(F + 'capabilities.json', c);
let st = fs.readFileSync(F + 'src/settings.ts', 'utf8');
st = st.replace('{ value: "filtros", displayName: "Filtros de agenda" }', '{ value: "filtros", displayName: "Filtros de agenda" },\n            { value: "simctl", displayName: "Simulador: controles" },\n            { value: "simabr", displayName: "Simulador: abrasividad" },\n            { value: "simcar", displayName: "Simulador: carga" },\n            { value: "simavc", displayName: "Simulador: avance" }');
fs.writeFileSync(F + 'src/settings.ts', st);

let l = fs.readFileSync(F + 'style/visual.less', 'utf8');
l += `
.fls-sim { flex-direction: row; align-items: center; gap: 12px; padding: 0 22px; border-radius: 14px; overflow: visible; }
.fls-sim .lb { font-size: 14.4px; font-weight: 800; letter-spacing: .06em; color: var(--tx); white-space: nowrap; }
.fls-sim .lb i { font-style: normal; color: var(--c); }
.fls-sim .lb.mu { font-weight: 700; color: var(--mu); letter-spacing: 0; }
.fls-sim .sp { flex: 1; }
.fls-sim .sel { position: relative; }
.fls-sim .sel::after { content: ""; position: absolute; right: 14px; top: 50%; width: 7px; height: 7px; border: solid var(--tx); border-width: 0 2px 2px 0; transform: translateY(-75%) rotate(45deg); pointer-events: none; }
.fls-sim select { appearance: none; -webkit-appearance: none; background: var(--act2); color: var(--tx); border: 1px solid var(--act2b); border-radius: 12px; padding: 9px 34px 9px 14px; font-size: 14.4px; font-weight: 700; outline: none; cursor: pointer; width: 280px; }
.fls-sim .wide select { width: 520px; }
.fls-sim option { background: var(--in); color: var(--tx); }
.fls-sim .ech { background: var(--act2); color: var(--mu); border: 1px solid var(--act2b); border-radius: 10px; padding: 8px 16px; font-size: 14.4px; font-weight: 700; cursor: pointer; }
.fls-sim .ech:hover { filter: brightness(1.2); }
.fls-sim .ech.on { color: var(--ec); border-color: color-mix(in srgb, var(--ec) 55%, transparent); background: color-mix(in srgb, var(--ec) 18%, transparent); }
.fls-chips { flex-direction: row; flex-wrap: wrap; align-content: flex-start; gap: 8px; padding: 0; background: transparent; border: 0; border-radius: 0; overflow: hidden; }
.fls-chips .chp { background: var(--in); color: var(--mu); border: 1px solid var(--bd); border-radius: 10px; padding: 7px 0; width: 74px; font-size: 14.4px; font-weight: 700; font-family: Consolas, monospace; cursor: pointer; }
.fls-chips .chp:hover { filter: brightness(1.25); }
.fls-chips .chp.on { color: var(--c); border-color: var(--c); background: color-mix(in srgb, var(--c) 16%, transparent); }
`;
fs.writeFileSync(F + 'style/visual.less', l);
const p = JSON.parse(fs.readFileSync(F + 'pbiviz.json', 'utf8'));
p.visual.version = '1.4.0.0'; p.version = '1.4.0.0';
fs.writeFileSync(F + 'pbiviz.json', JSON.stringify(p, null, 2));

// pagina: controles propios en lugar de segmentadores nativos
let e = fs.readFileSync('layout_sim_entry.js', 'utf8');
const a = e.indexOf("        htmlVisual('HTML Sim Banner'");
const z = e.indexOf("        htmlVisual('HTML Sim Inventario'");
e = e.slice(0, a) + `        customV('simctl', 10, 130, 1900, 66, 30, CV_FIELDS_SIM),
        htmlVisual('HTML Sim Fórmula', 10, 206, 1260, 150, 3),
        htmlVisual('HTML Sim Curva', 10, 366, 1260, 500, 4),
        htmlVisual('HTML Sim Parámetros', 10, 876, 1260, 250, 5),
        customV('simabr', 28, 968, 592, 96, 33, CV_FIELDS_TEMA),
        customV('simcar', 660, 968, 592, 96, 34, CV_FIELDS_TEMA),
        htmlVisual('HTML Sim Avance', 10, 1136, 1260, 124, 6),
        customV('simavc', 28, 1184, 1224, 60, 35, CV_FIELDS_TEMA),
` + e.slice(z);
fs.writeFileSync('layout_sim_entry.js', e);
let k = fs.readFileSync('layout_p3.js', 'utf8');
if (!k.includes('CV_FIELDS_SIM')) k += "const CV_FIELDS_SIM = { equipo: ['DimEquipo', 'Equipo'], repuesto: ['DimRepuesto', 'RepuestoBase'], tema: ['_Medidas', 'Tema Texto', 'M'] };\nconst CV_FIELDS_TEMA = { tema: ['_Medidas', 'Tema Texto', 'M'] };\n";
fs.writeFileSync('layout_p3.js', k);
console.log('ok');
