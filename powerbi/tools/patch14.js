// Parche 14 (unico): pagina Bodega con dos vistas (inventario / flujo) alternadas por marcadores de visibilidad
const fs = require('fs');
let s = fs.readFileSync('build.js', 'utf8');
if (s.includes('const P2 = {')) { console.log('ya aplicado'); process.exit(0); }
const rep = (a, b) => { if (!s.includes(a)) { console.log('NO ENCONTRADO:', a.slice(0, 90)); process.exit(1); } s = s.replace(a, b); };

// 1) medidas de la pagina Bodega (antes de "medidas que ya no se usan")
let blk = fs.readFileSync('bodega_block.js', 'utf8').split('${B2}').join('var(--b2)');
rep('// medidas que ya no se usan (mapa y tabla ahora son un visual propio)', blk + '\n// medidas que ya no se usan (mapa y tabla ahora son un visual propio)');

// 2) boton con texto dinamico (medida)
rep("st('default', { text: lit(`'${label}'`), fontSize:", "st('default', { text: o.textMeasure ? { expr: { Measure: { Expression: { SourceRef: { Entity: '_Medidas' } }, Property: o.textMeasure } } } : lit(`'${label}'`), fontSize:");

// 3) ids fijos antes de los layouts
rep('const layouts = [', fs.readFileSync('layout_p2.js', 'utf8') + '\nconst layouts = [');

// 4) reemplazar la entrada de la pagina Bodega
const a = s.indexOf("  { name: PG.p2, display: 'Bodega y Tránsito', visuals: () => [");
const b = s.indexOf('  ...HOJAS.map(', a);
if (a < 0 || b < a) { console.log('entrada de p2 no encontrada'); process.exit(1); }
s = s.slice(0, a) + fs.readFileSync('layout_p2_entry.js', 'utf8') + s.slice(b);

// 5) marcadores de vista + indice
rep("{ name: BM_CLARO }, { name: BM_OSCURO }],", "{ name: BM_CLARO }, { name: BM_OSCURO }, { name: BM_VINV }, { name: BM_VFLU }],");
rep("temaBm(BM_OSCURO, 'Tema oscuro', '☾');", `temaBm(BM_OSCURO, 'Tema oscuro', '☾');
const vistaBm = (name, label, showA) => fs.writeFileSync(path.join(BMD, name + '.bookmark.json'), JSON.stringify({
  $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/bookmark/2.1.0/schema.json',
  displayName: label, name,
  options: { targetVisualNames: [...P2_GA, ...P2_GB], suppressData: true, suppressDisplay: false, suppressActiveSection: true, applyOnlyToTargetVisuals: false },
  explorationState: { version: '1.3', activeSection: PG.p2, sections: { [PG.p2]: { visualContainers: Object.fromEntries([
    ...P2_GA.map(id => [id, vis(!showA)]), ...P2_GB.map(id => [id, vis(showA)]),
  ]) } } },
}, null, 2), 'utf8');
vistaBm(BM_VINV, 'Vista inventario', true);
vistaBm(BM_VFLU, 'Vista flujo', false);`);
fs.writeFileSync('build.js', s);
console.log('ok');
