// Parche 28: hoja Pronostico. Crea la tabla calculada PronEquipo y agrega la pagina a build.js.
// PronEquipo no se relaciona con nada a proposito: la hoja necesita siempre los 100 equipos (demanda de toda la base), aunque haya uno en seguimiento.
const fs = require('fs');
const R = (require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/'), MD = R + 'FLS-Flotacion.SemanticModel/definition/';
const die = m => { console.log('NO ENCONTRADO:', m); process.exit(1); };
const g = () => { const h = () => Math.floor(Math.random() * 16).toString(16); return [8, 4, 4, 4, 12].map(n => Array.from({ length: n }, h).join('')).join('-'); };

const rel = c => `RELATED(DimRepuesto[${c}])`, bod = c => `LOOKUPVALUE(Bodega[${c}], Bodega[SKU], RELATED(DimRepuesto[SKU]))`;
const COLS = [['EquipoId', 'int64', 'Flota[EquipoId]'], ['Tag', 'string', 'Flota[Tag]'], ['Faena', 'string', 'Flota[Faena]'], ['Repuesto', 'string', rel('Repuesto')], ['SKU', 'string', rel('SKU')], ['TRPct', 'int64', 'Flota[TRPct]'],
  ['VidaBaseDias', 'int64', rel('VidaBaseDias')], ['LtPanol', 'int64', rel('LeadTimePanolDias')], ['LtSantiago', 'int64', rel('LeadTimeSantiagoDias')], ['LtFabrica', 'int64', rel('LeadTimeFabricaDias')], ['StockPanol', 'int64', bod('StockPanol')], ['StockSantiago', 'int64', bod('StockSantiago')]];
const tf = MD + 'tables/PronEquipo.tmdl';
if (!fs.existsSync(tf)) fs.writeFileSync(tf, `table PronEquipo\n\tlineageTag: ${g()}\n\n` +
  COLS.map(c => `\tcolumn ${c[0]}\n\t\tdataType: ${c[1]}\n\t\tlineageTag: ${g()}\n\t\tsummarizeBy: none\n\t\tsourceColumn: [${c[0]}]\n`).join('\n') +
  `\n\tpartition PronEquipo = calculated\n\t\tmode: import\n\t\tsource = SELECTCOLUMNS(Flota, ${COLS.map(c => `"${c[0]}", ${c[2]}`).join(', ')})\n\n`);
let m = fs.readFileSync(MD + 'model.tmdl', 'utf8');
if (!/ref table PronEquipo\b/.test(m)) fs.writeFileSync(MD + 'model.tmdl', m.replace(/ref table Agenda(\r?\n)/, 'ref table Agenda$1ref table PronEquipo$1'));

let s = fs.readFileSync(R + 'tools/build.js', 'utf8');
if (!s.includes("customV('pronostico'")) {
  const ins = (a, b) => { if (!s.includes(a)) die(a.slice(0, 70)); s = s.replace(a, () => b); };
  const t0 = "add('Tema Texto Sen', `IF(COUNTROWS(SenLectura) > 0, IF([Tema Claro], \"claro\", \"oscuro\"))`, 'Tema');\n";
  ins(t0, t0 + "add('Tema Texto Pron', `IF(COUNTROWS(PronEquipo) > 0, IF([Tema Claro], \"claro\", \"oscuro\"))`, 'Tema');\n" +
    "// equipo en seguimiento (lo filtra el grupo de sincronizacion 'Equipo'); \"-\" si no hay\n" +
    "add('Tema Pron Equipo', `IF(COUNTROWS(PronEquipo) > 0, IF(HASONEVALUE(Flota[Tag]), VALUES(Flota[Tag]), \"-\"))`, 'Tema');\n");
  ins('const CV_FIELDS_SEN = {', `const CV_FIELDS_PRON = {
  snId: ['PronEquipo', 'EquipoId'], tag: ['PronEquipo', 'Tag'], faena: ['PronEquipo', 'Faena'], componente: ['PronEquipo', 'Repuesto'], sku: ['PronEquipo', 'SKU'], tr: ['PronEquipo', 'TRPct'], dias: ['PronEquipo', 'VidaBaseDias'],
  ltPanol: ['PronEquipo', 'LtPanol'], ltCD: ['PronEquipo', 'LtSantiago'], ltFab: ['PronEquipo', 'LtFabrica'], stockPanol: ['PronEquipo', 'StockPanol'], stockCD: ['PronEquipo', 'StockSantiago'],
  tema: ['_Medidas', 'Tema Texto Pron', 'M'], seg: ['_Medidas', 'Tema Pron Equipo', 'M'] };
const CV_FIELDS_SEN = {`);
  ins("  ...HOJAS.filter(h => !['Simulador', 'Sensores'].includes(h[0]))", `  { name: PG.pro, display: 'Pronóstico', height: 3070,
    visuals: () => {
      const o = { size: 9, radius: 18, bold: true };
      const v = customV('pronostico', 10, 130, 1900, 2930, 3, CV_FIELDS_PRON);
      v.visual.visualContainerObjects.visualHeader = [{ properties: { show: lit('false') } }];
      // botones sobre la cabecera del visual (su contenido queda 16 px adentro por el margen del tema)
      let x = 1876; const bs = [];
      [['⬇ Exportar a Excel', 182, S.util], ['📅 Ver en agenda', 168, { ...S.cyan, page: PG.p3 }], ['🧊 Ver gemelo digital', 206, { ...S.amber, page: PG.gem }], ['📦 Ver repuestos en Bodega', 252, { ...S.blue, page: PG.p2 }], ['📈 Simular en Predict+', 216, { ...S.primary, page: PG.simu }]]
        .forEach(([t, w, st], i) => { x -= w; bs.push(btn(t, x, 160, w, 42, 40 + i, { ...o, ...st })); x -= 8; });
      return [...topBar(PG.pro), v, ...bs];
    } },
  ...HOJAS.filter(h => !['Simulador', 'Sensores', 'Pronostico'].includes(h[0]))`);
  // el boton Cerrar de Sensores calza con el margen del tema
  ins("btn('Cerrar ✕', 1810, 138, 88, 27, 40,", "btn('Cerrar ✕', 1794, 152, 88, 27, 40,");
  fs.writeFileSync(R + 'tools/build.js', s);
}
let p = fs.readFileSync(R + 'tools/patch27_seguimiento.js', 'utf8');
if (!p.includes('syncrt')) {
  p = p.replace("SIM = 'a1b2c3d4e5f60718293a';", "SIM = 'a1b2c3d4e5f60718293a', PRO = 'a1b2c3d4e5f60718293d';")
    .replace("/'sync(rx|tx)'/", "/'sync(rx|tx|rt)'/")
    .replace("'syncrx', 700, 14, 460, 48, 62));", "'syncrx', 700, 14, 460, 48, 62));\n// Pronostico: ademas de mostrar, publica el equipo elegido en su lista\nput(PRO, visual('7f7f7f7f7f7f7f7f7f03', 'syncrt', 700, 14, 460, 48, 62));");
  fs.writeFileSync(R + 'tools/patch27_seguimiento.js', p);
}
console.log('ok');
