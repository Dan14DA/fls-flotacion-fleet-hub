// Visual propio v1.7: modo "sensores" (dashboard de sensores de la flota)
const fs = require('fs');
const F = (require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/visuals/FlotaInteractiva/');
const T = (require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/tools/');
let ts = fs.readFileSync(F + 'src/visual.ts', 'utf8');
if (ts.includes('renderSen(')) { console.log('ya aplicado'); process.exit(0); }
fs.writeFileSync(F + 'src/visual.bak_v16.ts', ts);
const rep = (a, b) => { if (!ts.includes(a)) { console.log('NO ENCONTRADO (ts):', a.slice(0, 90)); process.exit(1); } ts = ts.replace(a, b); };

// tipos y constantes
rep('const esc = (s: unknown): string =>',
  `interface SenS { nom: string; uni: string; dec: number; val: number; b0: number; esp: number; st: string; warn: number; bad: number; lim: number; ser: number[]; }
interface SenU { id: number; tag: string; modelo: string; faena: string; region: string; st: string; salud: number; des: number; rul: number; hor: number; fal: string; comp: string; mineral: string; tr: number; estB: string; anio: number; x: number; y: number; lado: string; ly: number; s: SenS[]; }
const SEN_CHIP: { [k: string]: string } = { ok: "✓ Normal", warn: "▲ Advertencia", bad: "✖ Alarma" };
const SEN_RANK: { [k: string]: number } = { ok: 0, warn: 1, bad: 2 };

const esc = (s: unknown): string =>`);
rep('"simall";\n', '"simall" | "sensores";\n');
rep('"simpar", "simanim", "simall"].includes(m) ? m : "mapa")', '"simpar", "simanim", "simall", "sensores"].includes(m) ? m : "mapa")');
rep('"simpar", "simanim", "simall"].includes(m);', '"simpar", "simanim", "simall", "sensores"].includes(m);');
rep('        if (this.mode === "simall") {',
  '        if (this.mode === "sensores") { this.renderSen(dv); this.root.classList.toggle("light", this.light); return; }\n        if (this.mode === "simall") {');
rep('    private simSpan = 100;',
  `    private simSpan = 100;
    private senU: SenU[] = [];
    private senSig = "";
    private senF = { faena: "all", model: "all", state: "all", q: "", sort: "sev" };
    private senPaused = false;
    private senTimer: number | undefined;
    private senSel = -1;
    private senSigK = "";
    private senSigG = "";
    private senSigM = "";`);
rep('\n    private renderFiltros(): void {', fs.readFileSync(T + 'sen_methods.txt', 'utf8'));
fs.writeFileSync(F + 'src/visual.ts', ts);

// capacidades
let c = fs.readFileSync(F + 'capabilities.json', 'utf8');
const roles = [['snId', 'Sen: equipo id'], ['snEst', 'Sen: estado equipo'], ['snSalud', 'Sen: salud'], ['snDes', 'Sen: desgaste'], ['snRul', 'Sen: vida restante h'], ['snHor', 'Sen: horas operadas'], ['snFal', 'Sen: falla activa'], ['snAnio', 'Sen: año instalación'],
  ['snOrd', 'Sen: orden sensor'], ['snNom', 'Sen: sensor'], ['snUni', 'Sen: unidad'], ['snDec', 'Sen: decimales'], ['snVal', 'Sen: valor'], ['snEsp', 'Sen: esperado'], ['snSt', 'Sen: estado sensor'], ['snWarn', 'Sen: umbral advertencia'], ['snBad', 'Sen: umbral alarma'], ['snLim', 'Sen: límite'], ['snSer', 'Sen: serie']];
const a1 = '{ "displayName": "Total", "name": "total", "kind": "Measure" }';
if (!c.includes(a1)) { console.log('NO ENCONTRADO caps roles'); process.exit(1); }
c = c.replace(a1, a1.replace('}', '},').replace(/,$/, '') + ',\n' + roles.map(([n, d]) => `        { "displayName": "${d}", "name": "${n}", "kind": "Grouping" }`).join(',\n'));
const a2 = '{ "for": { "in": "total" } }';
if (!c.includes(a2)) { console.log('NO ENCONTRADO caps select'); process.exit(1); }
c = c.replace(a2, a2 + ',\n' + roles.map(([n]) => `                        { "for": { "in": "${n}" } }`).join(',\n'));
const a3 = '{ "value": "simall", "displayName": "Simulador: deslizadores y animación" }';
if (!c.includes(a3)) { console.log('NO ENCONTRADO caps enum'); process.exit(1); }
c = c.replace(a3, a3 + ',\n                            { "value": "sensores", "displayName": "Dashboard de sensores" }');
c = c.replace('"dataReductionAlgorithm": { "window": { "count": 1000 } }', '"dataReductionAlgorithm": { "window": { "count": 3000 } }');
fs.writeFileSync(F + 'capabilities.json', c);
JSON.parse(c);

let st = fs.readFileSync(F + 'src/settings.ts', 'utf8');
const s3 = '{ value: "simall", displayName: "Simulador: deslizadores y animación" }';
if (!st.includes(s3)) { console.log('NO ENCONTRADO settings'); process.exit(1); }
st = st.replace(s3, s3 + ',\n            { value: "sensores", displayName: "Dashboard de sensores" }');
fs.writeFileSync(F + 'src/settings.ts', st);

fs.writeFileSync(F + 'style/visual.less', fs.readFileSync(F + 'style/visual.less', 'utf8') + fs.readFileSync(T + 'sen_style.txt', 'utf8'));
const p = JSON.parse(fs.readFileSync(F + 'pbiviz.json', 'utf8'));
p.visual.version = '1.7.0.0'; p.version = '1.7.0.0';
fs.writeFileSync(F + 'pbiviz.json', JSON.stringify(p, null, 2));
console.log('ok');
