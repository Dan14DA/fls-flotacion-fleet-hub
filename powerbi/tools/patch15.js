// Parche 15: filtros de Bodega dentro del encabezado de cada panel + columna EstadoStock
const fs = require('fs');
let s = fs.readFileSync('build.js', 'utf8');
if (s.includes('const HYB = 460')) { console.log('ya aplicado'); process.exit(0); }

// 1) ids y grupos
{
  const a = s.indexOf('// ids fijos de la pagina Bodega');
  const b = s.indexOf('const P2_GB = ');
  const e = s.indexOf('\n', b) + 1;
  if (a < 0 || b < a) { console.log('bloque P2 no encontrado'); process.exit(1); }
  s = s.slice(0, a) + fs.readFileSync('layout_p2.js', 'utf8') + s.slice(e);
}
// 2) entrada de la pagina
{
  const a = s.indexOf("  { name: PG.p2, display: 'Bodega y Tránsito',");
  const b = s.indexOf('  ...HOJAS.map(', a);
  if (a < 0 || b < a) { console.log('entrada p2 no encontrada'); process.exit(1); }
  s = s.slice(0, a) + fs.readFileSync('layout_p2_entry.js', 'utf8') + s.slice(b);
}
// 3) ficha: sin la etiqueta del SKU (ahi va el selector); el SKU pasa al titulo
const oldB = "font-weight:800;font-size:12px;color:${C};padding:3px 10px;border-radius:6px;border:1px solid";
if (!s.includes(oldB)) { console.log('NO ENCONTRADO badge SKU'); process.exit(1); }
s = s.replace(oldB, "display:none;font-weight:800;font-size:12px;color:${C};padding:3px 10px;border-radius:6px;border:1px solid");
const oldT = "& sku & ${q(`</span></div><div style='padding:12px 0 6px;font-size:16px;font-weight:800'>`)} & nom &";
if (!s.includes(oldT)) { console.log('NO ENCONTRADO titulo ficha'); process.exit(1); }
s = s.replace(oldT, "& sku & ${q(`</span></div><div style='padding:12px 0 6px;font-size:16px;font-weight:800'>`)} & sku & \" · \" & nom &");
fs.writeFileSync('build.js', s);

// 4) columna calculada EstadoStock en Bodega (una sola vez)
const BF = (require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/FLS-Flotacion.SemanticModel/definition/tables/Bodega.tmdl');
let bt = fs.readFileSync(BF, 'utf8');
if (!bt.includes('column EstadoStock')) {
  const col = `\tcolumn EstadoStock = IF(Bodega[StockPanol] > 0, "Con stock en pañol", IF(Bodega[StockSantiago] > 0, "Sin stock en pañol", "Bajo pedido"))\n\t\tdataType: string\n\t\tlineageTag: ${require('crypto').randomUUID()}\n\t\tsummarizeBy: none\n\n`;
  bt = bt.replace('\tpartition Bodega', col + '\tpartition Bodega');
  fs.writeFileSync(BF, bt, 'utf8');
}
console.log('ok');
