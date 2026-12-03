// Parche 16: la tabla de inventario de Bodega pasa a ser el visual propio (modo "inventario")
const fs = require('fs');
let s = fs.readFileSync('build.js', 'utf8');
if (s.includes('CV_FIELDS_INV')) { console.log('ya aplicado'); process.exit(0); }
const rep = (a, b) => { if (!s.includes(a)) { console.log('NO ENCONTRADO:', a.slice(0, 90)); process.exit(1); } s = s.replace(a, b); };

// campos del modo inventario y customV con campos configurables
rep('const customV = (modo, x, y, w, h, z) => ({', `const CV_FIELDS_INV = { sku: ['Bodega', 'SKU'], repuesto: ['DimRepuesto', 'Repuesto'], equipo: ['DimEquipo', 'Equipo'], stockPanol: ['Bodega', 'StockPanol'], stockCD: ['Bodega', 'StockSantiago'], ltPanol: ['DimRepuesto', 'LeadTimePanolDias'], ltCD: ['DimRepuesto', 'LeadTimeSantiagoDias'], ltFab: ['DimRepuesto', 'LeadTimeFabricaDias'], tema: ['_Medidas', 'Tema Texto Inv', 'M'] };
const customV = (modo, x, y, w, h, z, FLD = CV_FIELDS) => ({`);
rep('Object.entries(CV_FIELDS).map(', 'Object.entries(FLD).map(');
// medida de tema para el inventario (no depende de la flota)
rep("add('Btn Flujo Texto',", "add('Tema Texto Inv', `IF(COUNTROWS(Bodega) > 0, IF([Tema Claro], \"claro\", \"oscuro\"))`, 'Tema');\nadd('Btn Flujo Texto',");
// ids/grupos y entrada de la pagina
{
  const a = s.indexOf('// ids fijos de la pagina Bodega');
  const b = s.indexOf('const P2_GB = ');
  const e = s.indexOf('\n', b) + 1;
  if (a < 0 || b < a) { console.log('bloque P2 no encontrado'); process.exit(1); }
  s = s.slice(0, a) + fs.readFileSync('layout_p2.js', 'utf8') + s.slice(e);
}
{
  const a = s.indexOf("  { name: PG.p2, display: 'Bodega y Tránsito',");
  const b = s.indexOf('  ...HOJAS.map(', a);
  if (a < 0 || b < a) { console.log('entrada p2 no encontrada'); process.exit(1); }
  s = s.slice(0, a) + fs.readFileSync('layout_p2_entry.js', 'utf8') + s.slice(b);
}
fs.writeFileSync('build.js', s);
console.log('ok');
