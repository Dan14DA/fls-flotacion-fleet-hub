// Tablas de parametros del Simulador (what-if) + columna RepuestoBase en DimRepuesto
const fs = require('fs');
const MD = (require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/FLS-Flotacion.SemanticModel/definition/');
const g = () => { const h = () => Math.floor(Math.random() * 16).toString(16); return [8, 4, 4, 4, 12].map(n => Array.from({ length: n }, h).join('')).join('-'); };
const tbl = (name, col, type, src, fmt) => `table ${name}\n\tlineageTag: ${g()}\n\n\tcolumn ${col}\n\t\tdataType: ${type}\n\t\tlineageTag: ${g()}\n${fmt ? `\t\tformatString: ${fmt}\n` : ''}\t\tsummarizeBy: none\n\t\tsourceColumn: [${col}]\n\n\tpartition ${name} = calculated\n\t\tmode: import\n\t\tsource = ${src}\n\n`;
const T = {
  SimAbrasion: tbl('SimAbrasion', 'Abrasividad', 'int64', 'SELECTCOLUMNS(GENERATESERIES(80, 220, 10), "Abrasividad", [Value])', '0"%"'),
  SimCarga: tbl('SimCarga', 'Carga', 'int64', 'SELECTCOLUMNS(GENERATESERIES(70, 140, 5), "Carga", [Value])', '0"%"'),
  SimAvance: tbl('SimAvance', 'Avance', 'int64', 'SELECTCOLUMNS(GENERATESERIES(0, 100, 10), "Avance", [Value])', '0"%"'),
  SimEscenario: tbl('SimEscenario', 'Escenario', 'string', 'DATATABLE("Escenario", STRING, {{"A (Pañol Local)"}, {"B (CD Santiago)"}, {"C (Sin Stock / Fábrica)"}})'),
};
for (const [n, t] of Object.entries(T)) { const f = MD + 'tables/' + n + '.tmdl'; if (!fs.existsSync(f)) fs.writeFileSync(f, t); }
let m = fs.readFileSync(MD + 'model.tmdl', 'utf8');
for (const n of Object.keys(T)) if (!new RegExp('ref table ' + n + '\b').test(m)) m = m.replace(/ref table Agenda(\r?\n)/, `ref table Agenda$1ref table ${n}$1`);
fs.writeFileSync(MD + 'model.tmdl', m);
// columna calculada en DimRepuesto
const f = MD + 'tables/DimRepuesto.tmdl';
let d = fs.readFileSync(f, 'utf8');
if (!d.includes('column RepuestoBase')) {
  const col = `\tcolumn RepuestoBase = DimRepuesto[Repuesto] & " (Base: " & DimRepuesto[VidaBaseDias] & "d)"\n\t\tdataType: string\n\t\tlineageTag: ${g()}\n\t\tsummarizeBy: none\n\n`;
  d = d.replace(/(\r?\n)\tpartition /, (mm, nl) => nl + col.replace(/\n/g, nl) + '\tpartition ');
  fs.writeFileSync(f, d);
}
console.log('ok');
