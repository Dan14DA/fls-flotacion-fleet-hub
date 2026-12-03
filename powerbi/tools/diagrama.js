// Ordena la Vista de modelo: un diagrama general en estrella y uno por tema. Solo escribe diagramLayout.json (no toca datos ni relaciones).
const fs = require('fs'), M = __dirname + '/../FLS-Flotacion.SemanticModel/';
const T = {};
for (const f of fs.readdirSync(M + 'definition/tables')) {
  const s = fs.readFileSync(M + 'definition/tables/' + f, 'utf8');
  T[f.replace('.tmdl', '')] = { tag: (/^\tlineageTag: (.+?)\r?$/m.exec(s) || [])[1], n: (s.match(/^\tcolumn /gm) || []).length };
}
const REL = [...fs.readFileSync(M + 'definition/relationships.tmdl', 'utf8').matchAll(/fromColumn: (\w+)\.[^]*?toColumn: (\w+)\./g)].map(m => [m[1], m[2]]);
const W = 234, alto = t => t === '_Medidas' ? 272 : Math.min(344, 56 + 24 * T[t].n);
// posicion en columnas (380 px) y filas
const C = i => i * 380;
const D = [
  ['Todas las tablas', {
    DimModelo: [C(2), 0],
    DimEquipo: [C(0), 220], DimRepuesto: [C(1), 220], Flota: [C(2), 220], DimFaena: [C(3), 220], ContratoFaena: [C(4), 220], DimSLA: [C(5), 220],
    Bodega: [C(0), 600], Transito: [C(1), 600], Agenda: [C(2), 600], SenEquipo: [C(3), 600], SenLectura: [C(4), 600],
    _Medidas: [C(0), 1040], PronEquipo: [C(1), 1040], SimEscenario: [C(2), 1040], SimAvance: [C(3), 1040], SimCarga: [C(2), 1180], SimAbrasion: [C(3), 1180], Tema: [C(4), 1040],
  }],
  ['1 Flota y faenas', { DimModelo: [C(1), 0], DimRepuesto: [C(0), 220], Flota: [C(1), 220], DimFaena: [C(2), 220], ContratoFaena: [C(3), 220], DimSLA: [C(4), 220] }],
  ['2 Repuestos y bodegas', { DimEquipo: [C(0), 0], DimRepuesto: [C(1), 0], Flota: [C(2), 0], Bodega: [C(0), 380], Transito: [C(1), 380] }],
  ['3 Sensores', { DimFaena: [C(0), 0], SenEquipo: [C(1), 0], SenLectura: [C(2), 0] }],
  ['4 Agenda y pronóstico', { DimFaena: [C(0), 0], Flota: [C(1), 0], Agenda: [C(2), 0], PronEquipo: [C(3), 0] }],
  ['5 Simulador y apoyo', { SimEscenario: [C(0), 0], SimAvance: [C(1), 0], SimCarga: [C(0), 140], SimAbrasion: [C(1), 140], Tema: [C(2), 0], _Medidas: [C(3), 0] }],
];
const err = [];
for (const t in T) if (!D[0][1][t]) err.push('falta en el general: ' + t);
for (const [n, P] of D) {
  const b = Object.entries(P).map(([t, [x, y]]) => { if (!T[t]) err.push(n + ': no existe ' + t); return { t, x, y, h: alto(t) }; });
  b.forEach((p, i) => b.slice(i + 1).forEach(q => { if (p.x < q.x + W && q.x < p.x + W && p.y < q.y + q.h && q.y < p.y + p.h) err.push(n + ': se montan ' + p.t + ' y ' + q.t); }));
  // una linea recta entre dos tablas relacionadas no debe pasar por encima de otra
  for (const [a, c] of REL) {
    const p = b.find(v => v.t === a), q = b.find(v => v.t === c); if (!p || !q) continue;
    for (let k = 0; k <= 100; k++) { const x = p.x + W / 2 + (q.x - p.x) * k / 100, y = p.y + p.h / 2 + (q.y + q.h / 2 - p.y - p.h / 2) * k / 100; const z = b.find(v => v !== p && v !== q && x > v.x && x < v.x + W && y > v.y && y < v.y + v.h); if (z) { err.push(`${n}: ${a}-${c} pasa por ${z.t}`); break; } }
  }
}
if (err.length) { console.log(err.join('\n')); process.exit(1); }
const j = {
  version: '1.1.0',
  diagrams: D.map(([name, P], ordinal) => ({
    ordinal, scrollPosition: { x: 0, y: 0 },
    nodes: Object.entries(P).map(([t, [x, y]]) => ({ location: { x, y }, nodeIndex: t, ...(T[t].tag ? { nodeLineageTag: T[t].tag } : {}), size: { height: alto(t), width: W }, zIndex: 0 })),
    name, zoomValue: ordinal ? 100 : 70, pinKeyFieldsToTop: true, showExtraHeaderInfo: false, hideKeyFieldsWhenCollapsed: false, tablesLocked: false,
  })),
  selectedDiagram: 'Todas las tablas', defaultDiagram: 'Todas las tablas',
};
fs.writeFileSync(M + 'diagramLayout.json', JSON.stringify(j, null, 2));
console.log('ok', j.diagrams.map(d => d.name + ': ' + d.nodes.length).join(' | '), '| sin lineageTag:', Object.keys(T).filter(t => !T[t].tag).join(',') || 'ninguna');
