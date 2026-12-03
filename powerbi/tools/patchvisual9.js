// Visual propio v1.8: dashboard de sensores con simulacion real (fallas que evolucionan) y panel de detalle del equipo
const fs = require('fs');
const F = (require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/visuals/FlotaInteractiva/');
const T = (require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/tools/');
let ts = fs.readFileSync(F + 'src/visual.ts', 'utf8');
if (ts.includes('senOpen(')) { console.log('ya aplicado'); process.exit(0); }
fs.writeFileSync(F + 'src/visual.bak_v17.ts', ts);
const fail = m => { console.log('NO ENCONTRADO:', m); process.exit(1); };

// interfaces
const i0 = ts.indexOf('interface SenS {');
const i1 = ts.indexOf('const SEN_CHIP');
if (i0 < 0 || i1 < 0) fail('interfaces');
ts = ts.slice(0, i0) + `interface SenFa { key: string; name: string; fx: { [k: string]: number }; desc: string; }
interface SenS { key: string; nom: string; uni: string; dec: number; val: number; exp: number; st: string; warn: number; bad: number; lim: number; ser: number[]; }
interface SenU { id: number; tag: string; modelo: string; faena: string; region: string; st: string; salud: number; des: number; rul: number; hor: number; f: string; sev: number; faults: SenFa[]; comp: string; mineral: string; tr: number; estB: string; anio: number; x: number; y: number; lado: string; ly: number; s: SenS[]; }
` + ts.slice(i1);

// bloque de metodos
const m0 = ts.indexOf('    // ---------------------------------------------------------------- dashboard de sensores (flota)');
const m1 = ts.indexOf('    private renderFiltros(): void {');
if (m0 < 0 || m1 < 0 || m1 < m0) fail('bloque de metodos');
ts = ts.slice(0, m0) + fs.readFileSync(T + 'sen_methods2.txt', 'utf8') + ts.slice(m1 + '    private renderFiltros(): void {'.length);
fs.writeFileSync(F + 'src/visual.ts', ts);

// capacidades
let c = fs.readFileSync(F + 'capabilities.json', 'utf8');
const roles = [['snKey', 'Sen: clave sensor'], ['snFalK', 'Sen: falla activa (clave)'], ['snSev', 'Sen: severidad'], ['snFallas', 'Sen: catálogo de fallas']];
const a1 = '{ "displayName": "Sen: serie", "name": "snSer", "kind": "Grouping" }';
if (!c.includes(a1)) fail('caps roles');
c = c.replace(a1, a1 + ',\n' + roles.map(([n, d]) => `        { "displayName": "${d}", "name": "${n}", "kind": "Grouping" }`).join(',\n'));
const a2 = '{ "for": { "in": "snSer" } }';
if (!c.includes(a2)) fail('caps select');
c = c.replace(a2, a2 + ',\n' + roles.map(([n]) => `                        { "for": { "in": "${n}" } }`).join(',\n'));
fs.writeFileSync(F + 'capabilities.json', c);
JSON.parse(c);

// estilos del panel de detalle
fs.writeFileSync(F + 'style/visual.less', fs.readFileSync(F + 'style/visual.less', 'utf8') + `
.fls-sen .sd-drawer { position: absolute; top: 0; right: 0; bottom: 0; width: min(540px, 100%); background: var(--sd-panel); border-left: 1px solid var(--tw-line); box-shadow: -12px 0 30px rgba(0,0,0,.35); transform: translateX(102%); transition: transform .22s; overflow: auto; padding: 12px 14px; z-index: 3; scrollbar-width: thin; scrollbar-color: var(--tw-line) transparent; }
.fls-sen .sd-drawer.open { transform: none; }
.fls-sen .sd-dh { display: flex; justify-content: space-between; gap: 8px; align-items: flex-start; }
.fls-sen .sd-dh h3 { font-size: calc(var(--fs) * 14px); font-weight: 800; margin: 0; }
.fls-sen .sd-info { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 14px; margin: 10px 0; font-size: calc(var(--fs) * 11px); }
.fls-sen .sd-info div { display: flex; justify-content: space-between; gap: 8px; border-bottom: 1px dashed var(--tw-line); padding: 2px 0; }
.fls-sen .sd-info span { color: var(--sd-sub); }
.fls-sen .sd-info b { font-family: Consolas, monospace; font-weight: 600; text-align: right; }
.fls-sen .sd-sn { border: 1px solid var(--tw-line); border-radius: 12px; padding: 8px 10px; margin-bottom: 8px; border-left: 4px solid var(--c); background: var(--sd-bg); }
.fls-sen .sd-snh { display: flex; justify-content: space-between; align-items: center; font-size: calc(var(--fs) * 11.5px); font-weight: 700; gap: 6px; }
.fls-sen .sd-snv { font-size: calc(var(--fs) * 10.5px); color: var(--sd-sub); font-family: Consolas, monospace; margin: 2px 0 3px; }
.fls-sen .sd-sn svg { width: 100%; height: auto; display: block; }
.fls-sen .sd-ctl { border: 1px solid var(--tw-line); border-radius: 12px; padding: 8px 10px; margin: 8px 0; background: var(--sd-bg); font-size: calc(var(--fs) * 11px); }
.fls-sen .sd-ctl label { display: block; color: var(--sd-sub); margin-bottom: 4px; }
.fls-sen .sd-acts { display: flex; gap: 8px; flex-wrap: wrap; margin: 8px 0 4px; }
`);
const p = JSON.parse(fs.readFileSync(F + 'pbiviz.json', 'utf8'));
p.visual.version = '1.8.0.0'; p.version = '1.8.0.0';
fs.writeFileSync(F + 'pbiviz.json', JSON.stringify(p, null, 2));
console.log('ok');
