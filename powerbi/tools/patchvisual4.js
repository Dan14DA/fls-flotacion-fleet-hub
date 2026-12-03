// Visual propio v1.3: modo "filtros" (buscador + faena + equipo + prioridad + limpiar) con los textos del original
const fs = require('fs');
const F = (require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/visuals/FlotaInteractiva/');
let ts = fs.readFileSync(F + 'src/visual.ts', 'utf8');
if (ts.includes('renderFiltros')) { console.log('ya aplicado'); process.exit(0); }
const rep = (a, b) => { if (!ts.includes(a)) { console.log('NO ENCONTRADO (ts):', a.slice(0, 80)); process.exit(1); } ts = ts.replace(a, b); };

rep('"programa" | "buscar";\n', '"programa" | "buscar" | "filtros";\n');
rep('private busTimer: number | undefined;', 'private busTimer: number | undefined;\n    private fq = "";\n    private fFa = "all";\n    private fEq = "all";\n    private fPr = "all";\n    private optFa = new Set<string>();\n    private optEq = new Set<string>();\n    private optSig = "";');
rep('"programa", "buscar"].includes(m) ? m : "mapa")', '"programa", "buscar", "filtros"].includes(m) ? m : "mapa")');
rep('const agMode = ["calendario", "meses", "programa", "buscar"].includes(m);', 'const agMode = ["calendario", "meses", "programa", "buscar", "filtros"].includes(m);');
rep('        if (this.mode === "buscar") {', '        if (this.mode === "filtros") { this.renderFiltros(); this.root.classList.toggle("light", this.light); return; }\n        if (this.mode === "buscar") {');

const fn = `
    private renderFiltros(): void {
        this.rows.forEach(r => { this.optFa.add(r.faena); this.optEq.add(r.modelo); });
        const sig = this.optFa.size + "|" + this.optEq.size;
        if (this.builtMode !== "filtros") {
            this.builtMode = "filtros";
            this.optSig = "";
            this.root.className = "fls fls-fil" + (this.light ? " light" : "");
            this.setHtml(this.root,
                \`<input id="fls-fq" type="text" placeholder="Buscar PN, equipo, parte o faena…" />\` +
                \`<span class="sel"><select id="fls-ffa"></select></span><span class="sel"><select id="fls-feq"></select></span>\` +
                \`<span class="sel"><select id="fls-fpr"><option value="all">Todas las prioridades</option><option>Urgente</option><option>Próxima</option><option>Planificada</option></select></span>\` +
                \`<button id="fls-fclr" class="clr">Limpiar filtros</button>\`);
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
                this.setHtml(el, \`<option value="all">\${all}</option>\` + [...vals].sort().map(v => \`<option>\${esc(v)}</option>\`).join(""));
                el.value = cur;
            };
            fill("#fls-ffa", "Todas las faenas", this.optFa, this.fFa);
            fill("#fls-feq", "Todos los equipos", this.optEq, this.fEq);
        }
    }

    private applyFilters(): void {
        const fl: any[] = [];
        if (this.fq) fl.push({ $schema: "http://powerbi.com/product/schema#advanced", target: { table: "Agenda", column: "Busqueda" }, filterType: 0, logicalOperator: "And", conditions: [{ operator: "Contains", value: this.fq }] });
        const basic = (col: string, v: string) => ({ $schema: "http://powerbi.com/product/schema#basic", target: { table: "Agenda", column: col }, filterType: 1, operator: "In", values: [v] });
        if (this.fFa !== "all") fl.push(basic("Faena", this.fFa));
        if (this.fEq !== "all") fl.push(basic("Modelo", this.fEq));
        if (this.fPr !== "all") fl.push(basic("Prioridad", this.fPr));
        this.host.applyJsonFilter(null as any, "general", "filter", 1 as any);
        if (fl.length) this.host.applyJsonFilter(fl as any, "general", "filter", 0 as any);
    }

    private renderBuscar(`;
rep('\n    private renderBuscar(', fn);
fs.writeFileSync(F + 'src/visual.ts', ts);

let c = fs.readFileSync(F + 'capabilities.json', 'utf8');
c = c.replace('{ "value": "buscar", "displayName": "Buscador" }', '{ "value": "buscar", "displayName": "Buscador" },\n                            { "value": "filtros", "displayName": "Filtros de agenda" }');
fs.writeFileSync(F + 'capabilities.json', c);
let st = fs.readFileSync(F + 'src/settings.ts', 'utf8');
st = st.replace('{ value: "buscar", displayName: "Buscador" }', '{ value: "buscar", displayName: "Buscador" },\n            { value: "filtros", displayName: "Filtros de agenda" }');
fs.writeFileSync(F + 'src/settings.ts', st);

let l = fs.readFileSync(F + 'style/visual.less', 'utf8');
l += `
.fls-fil { flex-direction: row; align-items: center; gap: 10px; padding: 0; background: transparent; border: 0; border-radius: 0; overflow: visible; }
.fls-fil input { width: 300px; height: 100%; background: var(--in); color: var(--tx); border: 1px solid var(--bd); border-radius: 12px; padding: 0 14px; font-size: 14.4px; outline: none; }
.fls-fil .sel { position: relative; height: 100%; }
.fls-fil .sel::after { content: ""; position: absolute; right: 14px; top: 50%; width: 7px; height: 7px; border: solid var(--tx); border-width: 0 2px 2px 0; transform: translateY(-75%) rotate(45deg); pointer-events: none; }
.fls-fil select { appearance: none; -webkit-appearance: none; height: 100%; background: var(--in); color: var(--tx); border: 1px solid var(--bd); border-radius: 12px; padding: 0 34px 0 14px; font-size: 14.4px; font-weight: 600; outline: none; cursor: pointer; }
.fls-fil option { background: var(--in); color: var(--tx); }
.fls-fil .clr { height: 100%; padding: 0 20px; background: var(--act2); color: var(--tx); border: 1px solid var(--act2b); border-radius: 12px; font-size: 14.4px; font-weight: 700; cursor: pointer; }
.fls-fil .clr:hover { filter: brightness(1.25); }
`;
fs.writeFileSync(F + 'style/visual.less', l);
const p = JSON.parse(fs.readFileSync(F + 'pbiviz.json', 'utf8'));
p.visual.version = '1.3.0.0'; p.version = '1.3.0.0';
fs.writeFileSync(F + 'pbiviz.json', JSON.stringify(p, null, 2));

// pagina Agenda: una sola pieza de filtros
let e = fs.readFileSync('layout_p3_entry.js', 'utf8');
e = e.replace(/        withName\(customV\('buscar'[^\n]*\n[\s\S]*?btn\('Limpiar filtros'[^\n]*\n/, "        withName(customV('filtros', 26, 232, 1180, 44, 14, CV_FIELDS_FIL), P3.bus),\n");
fs.writeFileSync('layout_p3_entry.js', e);
let k = fs.readFileSync('layout_p3.js', 'utf8');
k = k.replace('const CV_FIELDS_BUS', "const CV_FIELDS_FIL = { faena: ['Agenda', 'Faena'], modelo: ['Agenda', 'Modelo'], estado: ['Agenda', 'Prioridad'], tema: ['_Medidas', 'Tema Texto Ag', 'M'] };\nconst CV_FIELDS_BUS");
fs.writeFileSync('layout_p3.js', k);
console.log('ok');
