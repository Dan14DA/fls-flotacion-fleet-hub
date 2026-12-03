// Parche 17: pagina Agenda de mantenciones (calendario, meses y programa como visual propio)
const fs = require('fs');
let s = fs.readFileSync('build.js', 'utf8');
if (s.includes('CV_FIELDS_AG')) { console.log('ya aplicado'); process.exit(0); }

const fail = m => { console.log('NO ENCONTRADO:', m); process.exit(1); };
// 1) medidas
{
  const a = s.indexOf('// medidas que ya no se usan (mapa y tabla');
  if (a < 0) fail('marcador medidas');
  s = s.slice(0, a) + fs.readFileSync('agenda_block.js', 'utf8') + '\n' + s.slice(a);
}
// 2) constantes de layout (despues de CV_FIELDS_INV)
{
  const a = s.indexOf('const customV = (modo');
  if (a < 0) fail('customV');
  s = s.slice(0, a) + fs.readFileSync('layout_p3.js', 'utf8') + s.slice(a);
}
// 3) entrada de la pagina
{
  const a = s.indexOf("  { name: PG.p3, display: 'Agenda y Cobertura'");
  const b = s.indexOf('\n];', a);
  if (a < 0 || b < a) fail('entrada p3');
  s = s.slice(0, a) + fs.readFileSync('layout_p3_entry.js', 'utf8').replace(/\n$/, '') + s.slice(b);
}
// 4) alto de pagina por pagina
if (!s.includes("const pageJson = (name, display, h)")) {
  s = s.replace('const pageJson = (name, display) => ({', 'const pageJson = (name, display, h) => ({');
  s = s.replace("displayOption: 'FitToWidth', height: PAGE_H,", "displayOption: 'FitToWidth', height: h || PAGE_H,");
  s = s.replace('pageJson(L.name, L.display)', 'pageJson(L.name, L.display, L.height)');
}
s = s.split('|SKU Sin Cobertura)').join('|SKU Sin Cobertura|Agenda Total)');
s = s.replace('const PROTECTED = new Set([PG.cover, PG.p1]);', 'const PROTECTED = new Set([PG.cover, PG.p1, PG.p2]);');
fs.writeFileSync('build.js', s);
console.log('ok');
