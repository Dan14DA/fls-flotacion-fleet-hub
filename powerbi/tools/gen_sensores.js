// Tablas del Dashboard de sensores: SenEquipo (100) y SenLectura (500) a partir de la instantanea fija tools/data/sen_snapshot.json
// (instantanea del simulador del HTML original con las TR de la tabla Flota). Se escriben como tablas calculadas DATATABLE.
const fs = require('fs');
const ROOT = (require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/');
const MD = ROOT + 'FLS-Flotacion.SemanticModel/definition/';
const snap = JSON.parse(fs.readFileSync(ROOT + 'tools/data/sen_snapshot.json', 'utf8'));
const g = () => { const h = () => Math.floor(Math.random() * 16).toString(16); return [8, 4, 4, 4, 12].map(n => Array.from({ length: n }, h).join('')).join('-'); };
const q = s => '"' + String(s).replace(/"/g, '""') + '"';
const n = (v, d) => String(Number(Number(v).toFixed(d)));

const eqCols = [['EquipoId', 'INTEGER', 'int64'], ['Tag', 'STRING', 'string'], ['Modelo', 'STRING', 'string'], ['EquipoKey', 'STRING', 'string'], ['Faena', 'STRING', 'string'], ['Region', 'STRING', 'string'],
  ['EstadoEquipo', 'STRING', 'string'], ['Salud', 'DOUBLE', 'double'], ['DesgastePct', 'DOUBLE', 'double'], ['VidaRestH', 'DOUBLE', 'double'], ['HorasOp', 'INTEGER', 'int64'], ['Falla', 'STRING', 'string'],
  ['Componente', 'STRING', 'string'], ['Mineral', 'STRING', 'string'], ['AnioInstalacion', 'INTEGER', 'int64'], ['TRPct', 'INTEGER', 'int64'], ['EstadoBase', 'STRING', 'string'], ['FallaKey', 'STRING', 'string'], ['Severidad', 'DOUBLE', 'double'], ['DatosEquipo', 'STRING', 'string']];
const leCols = [['EquipoId', 'INTEGER', 'int64'], ['Orden', 'INTEGER', 'int64'], ['SensorKey', 'STRING', 'string'], ['Sensor', 'STRING', 'string'], ['Unidad', 'STRING', 'string'], ['Decimales', 'INTEGER', 'int64'],
  ['Valor', 'DOUBLE', 'double'], ['Esperado', 'DOUBLE', 'double'], ['EstadoSensor', 'STRING', 'string'], ['UmbralAdv', 'DOUBLE', 'double'], ['UmbralAlarma', 'DOUBLE', 'double'], ['Limite', 'DOUBLE', 'double'], ['DatosSensor', 'STRING', 'string']];

const FA = JSON.parse(fs.readFileSync(ROOT + 'tools/data/sen_faults.json', 'utf8'));
const catalog = ek => (FA[ek] || []).map(f => { const fx = Object.entries(f.fx).map(([k, v]) => k + '=' + v).join(';'); const parts = [f.key, f.name, fx, f.desc]; parts.forEach(p => { if (p.includes("^") || p.includes("|")) throw new Error('delimitador en ' + p); }); return parts.join('^'); }).join('||');
const U = snap.units.slice().sort((a, b) => a.id - b.id);
const eqRows = U.map(u => [u.id, q(u.pn), q(u.model), q(u.eqKey), q(u.faena), q(u.region), q(u.st), n(u.health, 2), n(u.w, 1), n(u.rul, 0), Math.round(u.h), q(u.fName || ''), q(u.component), q(u.mineral), u.year, u.tr, q(u.status), q(u.f || ''), n(u.sev, 3), q([u.st, n(u.health, 2), n(u.w, 1), n(u.rul, 0), Math.round(u.h), u.f || '', n(u.sev, 3), u.year, catalog(u.eqKey)].join('~'))]);
const leRows = [];
U.forEach(u => u.sensors.forEach((s, i) => leRows.push([u.id, i + 1, q(s.k), q(s.name), q(s.unit), s.dec, n(s.val, s.dec + 2), n(s.exp, s.dec + 2), q(s.state), n(s.warn, 3), n(s.bad, 3), n(s.lim || 0, 3), q([i + 1, s.k, s.name, s.unit, s.dec, n(s.val, s.dec + 2), n(s.exp, s.dec + 2), s.state, n(s.warn, 3), n(s.bad, 3), n(s.lim || 0, 3), s.hist.slice(-120).map(v => n(v, s.dec + 2)).join(',')].join('~'))])));

const dt = (cols, rows) => 'DATATABLE(' + cols.map(c => q(c[0]) + ', ' + c[1]).join(', ') + ', {' + rows.map(r => '{' + r.join(', ') + '}').join(', ') + '})';
const tmdl = (name, cols, rows, fmt = {}) => `table ${name}\n\tlineageTag: ${g()}\n\n` + cols.map(c => `\tcolumn ${c[0]}\n\t\tdataType: ${c[2]}\n\t\tlineageTag: ${g()}\n${fmt[c[0]] ? `\t\tformatString: ${fmt[c[0]]}\n` : ''}\t\tsummarizeBy: none\n\t\tsourceColumn: [${c[0]}]\n`).join('\n') +
  `\n\tpartition ${name} = calculated\n\t\tmode: import\n\t\tsource = ${dt(cols, rows)}\n\n`;

fs.writeFileSync(MD + 'tables/SenEquipo.tmdl', tmdl('SenEquipo', eqCols, eqRows, { Salud: '0.0', DesgastePct: '0.0', VidaRestH: '#,0' }));
fs.writeFileSync(MD + 'tables/SenLectura.tmdl', tmdl('SenLectura', leCols, leRows));

// referencias en model.tmdl
let m = fs.readFileSync(MD + 'model.tmdl', 'utf8');
for (const t of ['SenEquipo', 'SenLectura']) if (!new RegExp('ref table ' + t + '\\b').test(m)) m = m.replace(/ref table Agenda(\r?\n)/, `ref table Agenda$1ref table ${t}$1`);
fs.writeFileSync(MD + 'model.tmdl', m);
// relaciones
let r = fs.readFileSync(MD + 'relationships.tmdl', 'utf8');
const nl = r.includes('\r\n') ? '\r\n' : '\n';
const rel = (name, from, to) => `relationship ${name}${nl}\tfromColumn: ${from}${nl}\ttoColumn: ${to}${nl}${nl}`;
if (!r.includes('SenLectura_EquipoId_SenEquipo_EquipoId')) r = r.replace(/\s*$/, nl + nl) + rel('SenLectura_EquipoId_SenEquipo_EquipoId', 'SenLectura.EquipoId', 'SenEquipo.EquipoId');
if (!r.includes('SenEquipo_Faena_DimFaena_Faena')) r = r.replace(/\s*$/, nl + nl) + rel('SenEquipo_Faena_DimFaena_Faena', 'SenEquipo.Faena', 'DimFaena.Faena');
fs.writeFileSync(MD + 'relationships.tmdl', r);
console.log('SenEquipo', eqRows.length, 'SenLectura', leRows.length, 'bytes', fs.statSync(MD + 'tables/SenLectura.tmdl').size);
