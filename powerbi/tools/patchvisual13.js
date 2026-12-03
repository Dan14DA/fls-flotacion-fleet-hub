const fs = require('fs');
const F = 'visuals/FlotaInteractiva/';
let ts = fs.readFileSync(F + 'src/visual.ts', 'utf8');
if (ts.includes('equipos</div>')) { console.log('ya aplicado'); process.exit(0); }
fs.writeFileSync(F + 'src/visual.bak_v112.ts', ts);
const rep = (a, b) => { if (!ts.includes(a)) { console.log('NO ENCONTRADO:', a.slice(0, 80)); process.exit(1); } ts = ts.replace(a, b); };
// receptor: muestra cuantas filas le llegan (diagnostico)
rep('if (this.mode === "syncrx") { this.builtMode = "syncrx"; this.root.className = "fls fls-rx"; return; }',
  'if (this.mode === "syncrx") { this.builtMode = "syncrx"; this.root.className = "fls fls-rx"; this.setHtml(this.root, `<div style="color:#fbbf24;font:12px Consolas;padding:2px 8px">sync: ${this.rows.length} equipos</div>`); return; }');
// selKeys desde el filtro vigente (sincronizado u propio)
rep('        this.rows = this.parse(dv);\n', `        this.rows = this.parse(dv);
        if (["tabla", "mapa", "inventario", "calendario", "meses", "programa"].includes(this.mode)) {
            const jf: any[] = ((options as any).jsonFilters || []) as any[];
            const ag = this.mode === "calendario" || this.mode === "meses" || this.mode === "programa";
            const col = this.mode === "inventario" ? "SKU" : ag ? "AgendaId" : "Tag";
            const f = jf.find(x => x && x.target && x.target.column === col && x.values);
            const ks = f ? (f.values as any[]).map(v => String(v)) : [];
            this.selKeys = new Set<string>(ks);
        }
`);
fs.writeFileSync(F + 'src/visual.ts', ts);
const pj = JSON.parse(fs.readFileSync(F + 'pbiviz.json', 'utf8')); pj.visual.version = '1.13.0.0'; pj.version = '1.13.0.0'; fs.writeFileSync(F + 'pbiviz.json', JSON.stringify(pj, null, 2));
// build.js: receptor con campo Tag; grupo Mant para calendario/meses/programa; receptor visible
let b = fs.readFileSync('tools/build.js', 'utf8');
b = b.replace("(() => { const v = customV('syncrx', 0, 0, 4, 4, 60, CV_FIELDS_BUS); v.isHidden = true; v.visual.syncGroup = { groupName: 'Equipo', fieldChanges: false, filterChanges: true }; return v; })(),",
  "(() => { const v = customV('syncrx', 10, 1262, 240, 18, 60, { tag: ['Flota', 'Tag'], tema: ['_Medidas', 'Tema Texto', 'M'] }); v.visual.syncGroup = { groupName: 'Equipo', fieldChanges: true, filterChanges: true }; return v; })(),");
const mk = (id, ) => '';
for (const k of ["'calendario', 10, 430, 1290, 720, 4, CV_FIELDS_AG)", "'meses', 10, 1160, 1900, 210, 6, CV_FIELDS_AG)", "'programa', 10, 1380, 1900, 580, 7, CV_FIELDS_AG)"]) {
  const a = 'withName(customV(' + k; if (!b.includes(a)) { console.log('NO build', k); process.exit(1); }
  b = b.replace(a, 'withName(sg(customV(' + k + ')');
}
b = b.replace('const CV_GUID =', "const sg = v => { v.visual.syncGroup = { groupName: 'Mant', fieldChanges: true, filterChanges: true }; return v; };\nconst CV_GUID =");
fs.writeFileSync('tools/build.js', b);
// p1 tabla y p2 receptor
const base = 'FLS-Flotacion.Report/definition/pages/';
const sync = { groupName: 'Equipo', fieldChanges: true, filterChanges: true };
for (const d of fs.readdirSync(base + '341cf7f7d564616a8fc2/visuals/')) { const f = base + '341cf7f7d564616a8fc2/visuals/' + d + '/visual.json'; const j = JSON.parse(fs.readFileSync(f, 'utf8')); if (j.visual.objects && j.visual.objects.vista && JSON.stringify(j.visual.objects.vista).includes("'tabla'")) { j.visual.syncGroup = sync; fs.writeFileSync(f, JSON.stringify(j, null, 2)); } }
const rf = base + '2996dd1df0a09850594e/visuals/7f7f7f7f7f7f7f7f7f01/visual.json'; const rx = JSON.parse(fs.readFileSync(rf, 'utf8'));
delete rx.isHidden; rx.position = { x: 10, y: 1262, z: 60, height: 18, width: 240, tabOrder: 60 }; rx.visual.syncGroup = sync;
rx.visual.query.queryState = { tag: { projections: [{ field: { Column: { Expression: { SourceRef: { Entity: 'Flota' } }, Property: 'Tag' } }, queryRef: 'Flota.Tag', nativeQueryRef: 'Tag' }] }, tema: rx.visual.query.queryState.tema };
fs.writeFileSync(rf, JSON.stringify(rx, null, 2));
console.log('ok');
