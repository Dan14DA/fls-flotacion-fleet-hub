// Genera la tabla Agenda (TMDL) a partir de Flota / DimRepuesto / Bodega (datos fijos sinteticos)
const fs = require('fs');
const T = require('./tables.json');
const MD = (require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/FLS-Flotacion.SemanticModel/definition/');
const rep = Object.fromEntries(T.DimRepuesto.rows.map(r => [r[1], r]));
const bod = Object.fromEntries(T.Bodega.rows.map(r => [r[0], r]));
const mod = Object.fromEntries(T.DimModelo.rows.map(r => [r[0], r[1]]));
const DUR = { reflux: 24, wemco_ii: 16, column: 14, scrubber: 28 };
console.log('equipos:', [...new Set(Object.values(mod))].join(', '));
let s = 20261202; const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const items = T.Flota.rows.map(f => ({ f, k: f[6] + rnd() * 12 })).sort((a, b) => a.k - b.k);
// cupos por mes calendario a partir de dic-2026 (suman 100)
const CUPO = [33, 28, 10, 14, 9, 1, 1, 1, 2, 0, 1, 0];
const base = Date.UTC(2026, 11, 1);
const out = [];
let p = 0;
CUPO.forEach((n, m) => {
  const y = 2026 + Math.floor((11 + m) / 12), mo = (11 + m) % 12;
  const dim = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
  for (let i = 0; i < n; i++) {
    const it = items[p++];
    let day = m === 0 ? (i < 10 ? 1 + Math.floor(rnd() * 6) : 8 + Math.floor(rnd() * 23)) : 1 + Math.floor(rnd() * dim);
    day = Math.min(day, dim);
    const off = Math.round((Date.UTC(y, mo, day) - base) / 864e5);
    out.push({ f: it.f, off: Math.max(1, off) });
  }
});
const rows = out.map(({ f, off }, i) => {
  const r = rep[f[3]], b = bod[r[0]];
  const ek = mod[f[2]];
  const node = b[1] > 0 ? ['Pañol faena', r[5]] : b[2] > 0 ? ['CD Santiago', r[6]] : ['Planta FLS', r[7]];
  return [i + 1, f[1], f[2], f[4], r[3], f[6], off, DUR[ek] || 20, node[0], node[1]];
}).sort((a, b) => a[6] - b[6] || a[3].localeCompare(b[3]));
rows.forEach((r, i) => r[0] = i + 1);
const cols = [['AgendaId', 'int64', 'Int64.Type'], ['Tag', 'string', 'text'], ['Modelo', 'string', 'text'], ['Faena', 'string', 'text'], ['Parte', 'string', 'text'], ['TRPct', 'int64', 'Int64.Type'], ['DiasBase', 'int64', 'Int64.Type'], ['DuracionH', 'int64', 'Int64.Type'], ['Nodo', 'string', 'text'], ['LtDias', 'int64', 'Int64.Type']];
const g = () => { const h = () => Math.floor(rnd() * 16).toString(16); return `${[8, 4, 4, 4, 12].map(n => Array.from({ length: n }, h).join('')).join('-')}`; };
const q = v => typeof v === 'string' ? '"' + v.replace(/"/g, '""') + '"' : String(v);
const calc = (name, type, expr, extra = '') => `\tcolumn ${name} = ${expr.replace(/\n/g, ' ')}\n\t\tdataType: ${type}\n\t\tlineageTag: ${g()}\n${extra}\t\tsummarizeBy: none\n\n`;
let t = `table Agenda\n\tlineageTag: ${g()}\n\n`;
for (const [n, dt] of cols) t += `\tcolumn ${n}\n\t\tdataType: ${dt}\n\t\tlineageTag: ${g()}\n\t\tsummarizeBy: none\n\t\tsourceColumn: ${n}\n\n`;
t += calc('Fecha', 'dateTime', 'VAR f = TODAY() + Agenda[DiasBase]\nVAR w = WEEKDAY(f, 2)\nRETURN IF(w = 6, f - 1, IF(w = 7, f - 2, f))', '\t\tformatString: dd/mm/yyyy\n');
t += calc('Dias', 'int64', 'INT(Agenda[Fecha] - TODAY())');
t += calc('Prioridad', 'string', 'IF(Agenda[Dias] <= 7, "Urgente", IF(Agenda[Dias] <= 30, "Próxima", "Planificada"))');
t += calc('PedirAntes', 'dateTime', 'Agenda[Fecha] - Agenda[LtDias]', '\t\tformatString: dd/mm/yyyy\n');
t += calc('PedidoAtrasado', 'int64', 'IF(Agenda[PedirAntes] <= TODAY(), 1, 0)');
t += calc('MesIdx', 'int64', '(YEAR(Agenda[Fecha]) - YEAR(TODAY())) * 12 + MONTH(Agenda[Fecha]) - MONTH(TODAY())');
t += calc('Busqueda', 'string', 'Agenda[Tag] & " " & Agenda[Modelo] & " " & Agenda[Parte] & " " & Agenda[Faena]');
const typ = 'type table [' + cols.map(([n, , m]) => n + ' = ' + m).join(', ') + ']';
t += `\tpartition Agenda = m\n\t\tmode: import\n\t\tsource = let Origen = #table( ${typ}, { ${rows.map(r => '{' + r.map(q).join(', ') + '}').join(', ')} } ) in Origen\n\n`;
fs.writeFileSync(MD + 'tables/Agenda.tmdl', t);
let m = fs.readFileSync(MD + 'model.tmdl', 'utf8');
if (!/ref table Agenda/.test(m)) {
  m = m.replace('ref table Transito\n', 'ref table Transito\nref table Agenda\n');
  m = m.replace('"Transito","ContratoFaena"]', '"Transito","ContratoFaena","Agenda"]');
  fs.writeFileSync(MD + 'model.tmdl', m);
}
const per = {}; rows.forEach(r => { const d = new Date(base + r[6] * 864e5); const k = d.getUTCFullYear() + '-' + (d.getUTCMonth() + 1); per[k] = (per[k] || 0) + 1; });
console.log('filas', rows.length, JSON.stringify(per), 'urgentes<=7:', rows.filter(r => r[6] <= 7).length);
