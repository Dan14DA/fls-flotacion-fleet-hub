// Parche 23: pagina Dashboard Sensores (visual propio modo "sensores")
const fs = require('fs');
let s = fs.readFileSync('build.js', 'utf8');
if (s.includes("customV('sensores'")) { console.log('ya aplicado'); process.exit(0); }
fs.copyFileSync('build.js', 'build.bak_antes_sensores.js');
const fail = m => { console.log('NO ENCONTRADO:', m); process.exit(1); };
const a1 = "const CV_FIELDS_TEMA = { tema: ['_Medidas', 'Tema Texto', 'M'] };\n";
if (!s.includes(a1)) fail('CV_FIELDS_TEMA');
s = s.replace(a1, a1 + `const CV_FIELDS_SEN = {
  snId: ['SenEquipo', 'EquipoId'], tag: ['SenEquipo', 'Tag'], modelo: ['SenEquipo', 'Modelo'], faena: ['SenEquipo', 'Faena'], region: ['SenEquipo', 'Region'],
  componente: ['SenEquipo', 'Componente'], mineral: ['SenEquipo', 'Mineral'], estado: ['SenEquipo', 'EstadoBase'], tr: ['SenEquipo', 'TRPct'], snAnio: ['SenEquipo', 'AnioInstalacion'],
  snEst: ['SenEquipo', 'Estado'], snSalud: ['SenEquipo', 'Salud'], snDes: ['SenEquipo', 'DesgastePct'], snRul: ['SenEquipo', 'VidaRestH'], snHor: ['SenEquipo', 'HorasOp'], snFal: ['SenEquipo', 'Falla'],
  mapaX: ['DimFaena', 'MapaX'], mapaY: ['DimFaena', 'MapaY'], mapaLado: ['DimFaena', 'MapaLado'], mapaEtiquetaY: ['DimFaena', 'MapaEtiquetaY'],
  snOrd: ['SenLectura', 'Orden'], snNom: ['SenLectura', 'Sensor'], snUni: ['SenLectura', 'Unidad'], snDec: ['SenLectura', 'Decimales'], snVal: ['SenLectura', 'Valor'], snEsp: ['SenLectura', 'Esperado'],
  snSt: ['SenLectura', 'Estado'], snWarn: ['SenLectura', 'UmbralAdv'], snBad: ['SenLectura', 'UmbralAlarma'], snLim: ['SenLectura', 'Limite'], snSer: ['SenLectura', 'Serie'],
  tema: ['_Medidas', 'Tema Texto', 'M'] };
`);
const a2 = "  ...HOJAS.filter(h => h[0] !== 'Simulador').map(([k, tab]) => {";
if (!s.includes(a2)) fail('HOJAS.filter');
s = s.replace(a2, `  { name: PG.sen, display: 'Dashboard Sensores',
    visuals: () => [
      ...topBar(PG.sen),
      (() => { const v = customV('sensores', 10, 130, 1900, 1140, 3, CV_FIELDS_SEN); v.visual.visualContainerObjects.visualHeader = [{ properties: { show: lit('false') } }]; return v; })(),
    ] },
  ...HOJAS.filter(h => !['Simulador', 'Sensores'].includes(h[0])).map(([k, tab]) => {`);
fs.writeFileSync('build.js', s);
console.log('ok');
