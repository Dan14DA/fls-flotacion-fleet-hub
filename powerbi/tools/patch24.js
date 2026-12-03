// Parche 24: medida de tema propia de la hoja Sensores (el cruce de tablas necesita una medida que dependa de SenLectura) + campos del visual
const fs = require('fs');
let s = fs.readFileSync('build.js', 'utf8');
if (s.includes("'Tema Texto Sen'")) { console.log('ya aplicado'); process.exit(0); }
fs.copyFileSync('build.js', 'build.bak_antes_sen2.js');
const fail = m => { console.log('NO ENCONTRADO:', m); process.exit(1); };
const a1 = "add('Tema Texto Ag', `IF(COUNTROWS(Agenda) > 0, IF([Tema Claro], \"claro\", \"oscuro\"))`, 'Tema');\n";
if (!s.includes(a1)) fail('Tema Texto Ag');
s = s.replace(a1, a1 + "add('Tema Texto Sen', `IF(COUNTROWS(SenLectura) > 0, IF([Tema Claro], \"claro\", \"oscuro\"))`, 'Tema');\n");
// campos del visual
const f0 = s.indexOf('const CV_FIELDS_SEN = {');
const f1 = s.indexOf('};', f0);
if (f0 < 0 || f1 < 0) fail('CV_FIELDS_SEN');
s = s.slice(0, f0) + `const CV_FIELDS_SEN = {
  snId: ['SenEquipo', 'EquipoId'], tag: ['SenEquipo', 'Tag'], modelo: ['SenEquipo', 'Modelo'], faena: ['SenEquipo', 'Faena'], region: ['SenEquipo', 'Region'],
  componente: ['SenEquipo', 'Componente'], mineral: ['SenEquipo', 'Mineral'], estado: ['SenEquipo', 'EstadoBase'], tr: ['SenEquipo', 'TRPct'], snAnio: ['SenEquipo', 'AnioInstalacion'],
  snEst: ['SenEquipo', 'Estado'], snSalud: ['SenEquipo', 'Salud'], snDes: ['SenEquipo', 'DesgastePct'], snRul: ['SenEquipo', 'VidaRestH'], snHor: ['SenEquipo', 'HorasOp'],
  snFalK: ['SenEquipo', 'FallaKey'], snSev: ['SenEquipo', 'Severidad'], snFallas: ['SenEquipo', 'Fallas'],
  mapaX: ['DimFaena', 'MapaX'], mapaY: ['DimFaena', 'MapaY'], mapaLado: ['DimFaena', 'MapaLado'], mapaEtiquetaY: ['DimFaena', 'MapaEtiquetaY'],
  snOrd: ['SenLectura', 'Orden'], snKey: ['SenLectura', 'SensorKey'], snNom: ['SenLectura', 'Sensor'], snUni: ['SenLectura', 'Unidad'], snDec: ['SenLectura', 'Decimales'], snVal: ['SenLectura', 'Valor'], snEsp: ['SenLectura', 'Esperado'],
  snSt: ['SenLectura', 'Estado'], snWarn: ['SenLectura', 'UmbralAdv'], snBad: ['SenLectura', 'UmbralAlarma'], snLim: ['SenLectura', 'Limite'], snSer: ['SenLectura', 'Serie'],
  tema: ['_Medidas', 'Tema Texto Sen', 'M'] ` + s.slice(f1);
fs.writeFileSync('build.js', s);
console.log('ok');
