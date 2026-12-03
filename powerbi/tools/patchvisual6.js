// Visual propio v1.5: deslizadores reales (abrasividad y carga) y controles de animacion del simulador
const fs = require('fs');
const F = (require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/visuals/FlotaInteractiva/');
let ts = fs.readFileSync(F + 'src/visual.ts', 'utf8');
if (ts.includes('renderSimPar')) { console.log('ya aplicado'); process.exit(0); }
const rep = (a, b) => { if (!ts.includes(a)) { console.log('NO ENCONTRADO (ts):', a.slice(0, 80)); process.exit(1); } ts = ts.replace(a, b); };

rep('"simctl" | "simabr" | "simcar" | "simavc";\n', '"simctl" | "simabr" | "simcar" | "simavc" | "simpar" | "simanim";\n');
rep('"simctl", "simabr", "simcar", "simavc"].includes(m) ? m : "mapa")', '"simctl", "simabr", "simcar", "simavc", "simpar", "simanim"].includes(m) ? m : "mapa")');
rep('"simctl", "simabr", "simcar", "simavc"].includes(m);', '"simctl", "simabr", "simcar", "simavc", "simpar", "simanim"].includes(m);');
rep('        if (this.mode === "simctl") {', '        if (this.mode === "simpar") { this.renderSimPar(); this.root.classList.toggle("light", this.light); return; }\n        if (this.mode === "simanim") { this.simSpan = this.rows.length ? this.rows[0].total : this.simSpan; this.renderSimAnim(); this.root.classList.toggle("light", this.light); return; }\n        if (this.mode === "simctl") {');
rep('    private sSig = "";', '    private sSig = "";\n    private pAbr = 100;\n    private pCar = 100;\n    private aPlay = false;\n    private aSpeed = 1;\n    private aPct = 0;\n    private aTimer: number | undefined;\n    private simSpan = 100;');

const fn = `
    // ---------------------------------------------------------------- simulador: deslizadores y animacion
    private renderSimPar(): void {
        this.builtMode = "simpar";
        this.root.className = "fls fls-par" + (this.light ? " light" : "");
        this.setHtml(this.root, \`<input type="range" id="fls-pa" min="80" max="220" step="10" value="\${this.pAbr}" /><input type="range" id="fls-pc" min="70" max="140" step="5" value="\${this.pCar}" />\`);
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
            \`<button class="play" data-a="play"><span class="fill" style="width:\${this.aPct}%"></span><span class="pt">\${this.aPlay ? "❚❚ PAUSAR ANIMACIÓN" : "▶ INICIAR ANIMACIÓN"}</span></button>\` +
            \`<button class="plus" data-a="plus">⏭ +10d</button>\` +
            \`<div class="spd"><span>Velocidad:</span><span class="chs">\${sp.map(v => \`<button class="sc\${v === this.aSpeed ? " on" : ""}" data-s="\${v}">\${v}x</button>\`).join("")}</span></div>\`);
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

    private renderFiltros(): void {`;
rep('\n    private renderFiltros(): void {', fn);
fs.writeFileSync(F + 'src/visual.ts', ts);

let c = fs.readFileSync(F + 'capabilities.json', 'utf8');
c = c.replace('{ "value": "simavc", "displayName": "Simulador: avance" }', '{ "value": "simavc", "displayName": "Simulador: avance" },\n                            { "value": "simpar", "displayName": "Simulador: deslizadores" },\n                            { "value": "simanim", "displayName": "Simulador: animación" }');
fs.writeFileSync(F + 'capabilities.json', c);
let st = fs.readFileSync(F + 'src/settings.ts', 'utf8');
st = st.replace('{ value: "simavc", displayName: "Simulador: avance" }', '{ value: "simavc", displayName: "Simulador: avance" },\n            { value: "simpar", displayName: "Simulador: deslizadores" },\n            { value: "simanim", displayName: "Simulador: animación" }');
fs.writeFileSync(F + 'src/settings.ts', st);

let l = fs.readFileSync(F + 'style/visual.less', 'utf8');
l += `
.fls-par { flex-direction: row; align-items: center; gap: 42px; padding: 0; background: transparent; border: 0; border-radius: 0; overflow: visible; }
.fls-par input[type=range] { -webkit-appearance: none; appearance: none; flex: 1; height: 7px; border-radius: 4px; background: var(--bd); outline: none; cursor: pointer; }
.fls-par input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 17px; height: 17px; border-radius: 50%; background: var(--c); border: 0; cursor: pointer; }
.fls-anim { flex-direction: row; align-items: stretch; gap: 12px; padding: 0; background: transparent; border: 0; border-radius: 0; overflow: visible; }
.fls-anim .play { position: relative; flex: 1; border: 0; border-radius: 12px; background: #003366; color: #fff; font-size: 14.4px; font-weight: 900; letter-spacing: .05em; cursor: pointer; overflow: hidden; }
.fls-anim .play .fill { position: absolute; left: 0; top: 0; bottom: 0; background: #0b5aa8; }
.fls-anim .play .pt { position: relative; }
.fls-anim .play:hover { filter: brightness(1.2); }
.fls-anim .plus { width: 100px; border: 1px solid var(--act2b); border-radius: 12px; background: var(--act2); color: var(--tx); font-size: 14.4px; font-weight: 700; cursor: pointer; }
.fls-anim .plus:hover { filter: brightness(1.2); }
.fls-anim .spd { flex: 1; display: flex; align-items: center; justify-content: space-between; padding: 0 12px; background: var(--in); border: 1px solid var(--bd); border-radius: 12px; font-size: 14.4px; color: var(--mu); }
.fls-anim .chs { display: flex; gap: 6px; }
.fls-anim .sc { padding: 5px 11px; border-radius: 8px; border: 1px solid var(--act2b); background: var(--act2); color: var(--mu); font-size: 13.2px; font-weight: 700; cursor: pointer; }
.fls-anim .sc.on { color: var(--c); border-color: var(--c); background: color-mix(in srgb, var(--c) 16%, transparent); }
`;
fs.writeFileSync(F + 'style/visual.less', l);
const p = JSON.parse(fs.readFileSync(F + 'pbiviz.json', 'utf8'));
p.visual.version = '1.5.0.0'; p.version = '1.5.0.0';
fs.writeFileSync(F + 'pbiviz.json', JSON.stringify(p, null, 2));

// modelo: avance de a 1 %
const mf = (require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/FLS-Flotacion.SemanticModel/definition/tables/SimAvance.tmdl');
fs.writeFileSync(mf, fs.readFileSync(mf, 'utf8').replace('GENERATESERIES(0, 100, 10)', 'GENERATESERIES(0, 100, 1)'));

// medidas: dias del tramo (para +10d) y panel de avance sin cabecera
let sb = fs.readFileSync('sim_block.js', 'utf8');
if (!sb.includes('Tema Sim Span')) {
  const a = sb.indexOf("add('HTML Sim Avance'");
  const b = sb.indexOf('// ---- inventario ----');
  sb = sb.slice(0, a) + "add('HTML Sim Avance', q(`<div style='${PANEL}'></div>`), 'Simulador');\nadd('Tema Sim Span', `${SV}\\nRETURN ROUND(span, 0)`, 'Simulador');\n\n" + sb.slice(b);
  sb = sb.split('height:166px;position:relative').join('height:120px;position:relative');
  fs.writeFileSync('sim_block.js', sb);
}

// pagina
let e = fs.readFileSync('layout_sim_entry.js', 'utf8');
const a1 = e.indexOf("        htmlVisual('HTML Sim Parámetros'");
const z1 = e.indexOf("        htmlVisual('HTML Sim Inventario'");
e = e.slice(0, a1) + `        htmlVisual('HTML Sim Parámetros', 10, 876, 1260, 190, 5),
        customV('simpar', 40, 978, 1200, 30, 33, CV_FIELDS_TEMA),
        htmlVisual('HTML Sim Avance', 10, 1076, 1260, 96, 6),
        customV('simanim', 24, 1088, 1232, 72, 35, CV_FIELDS_SIMP),
` + e.slice(z1);
fs.writeFileSync('layout_sim_entry.js', e);
console.log('ok');
