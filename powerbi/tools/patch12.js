// Parche 12 (unico): hojas provisionales + botones que llevan a ellas (el generador queda actualizado)
const fs = require('fs');
let s = fs.readFileSync('build.js', 'utf8');
if (s.includes("simu: 'a1b2c3d4e5f60718293a'")) { console.log('ya aplicado'); process.exit(0); }
const rep = (a, b) => { if (!s.includes(a)) { console.log('NO ENCONTRADO:', a.slice(0, 90)); process.exit(1); } s = s.replace(a, b); };

rep("cover: '0c1f5e7a9b3d2e4f6a81' };", "cover: '0c1f5e7a9b3d2e4f6a81', simu: 'a1b2c3d4e5f60718293a', gem: 'a1b2c3d4e5f60718293b', sen: 'a1b2c3d4e5f60718293c', pro: 'a1b2c3d4e5f60718293d' };");
rep("p3: '7e1a0c3b5d9f2a4c6e13' };", "p3: '7e1a0c3b5d9f2a4c6e13', simu: '7e1a0c3b5d9f2a4c6e14', gem: '7e1a0c3b5d9f2a4c6e15', sen: '7e1a0c3b5d9f2a4c6e16', pro: '7e1a0c3b5d9f2a4c6e17' };");

// pestañas de la barra superior -> hojas nuevas
rep("['Simulador Predict+', null],", "['Simulador Predict+', PG.simu],");
rep("['Gemelo Digital', null], ['Dashboard Sensores', null], ['Pronóstico', null],", "['Gemelo Digital', PG.gem], ['Dashboard Sensores', PG.sen], ['Pronóstico', PG.pro],");

// botones de la ficha (definicion del generador de la pagina 1; la pagina esta protegida, se parchea aparte)
rep("btn('Ver pronóstico', COLX, BY, 158, 42, 44, { size: 10, radius: 16, ...S.cyan })", "btn('Ver pronóstico', COLX, BY, 158, 42, 44, { size: 10, radius: 16, page: PG.pro, ...S.cyan })");
rep("btn('Ver gemelo digital', COLX + 166, BY, 184, 42, 45, { size: 10, radius: 16, ...S.amber })", "btn('Ver gemelo digital', COLX + 166, BY, 184, 42, 45, { size: 10, radius: 16, page: PG.gem, ...S.amber })");
rep("btn('Simular Desgaste en Predict+', COLX + 602, BY, 274, 42, 47, { size: 10, radius: 16, ...S.primary })", "btn('Simular Desgaste en Predict+', COLX + 602, BY, 274, 42, 47, { size: 10, radius: 16, page: PG.simu, ...S.primary })");

// medidas de las hojas provisionales (antes de escribir el TMDL)
const card = `
// ---- hojas provisionales ----
const HOJAS = [
  ['Simulador', 'Simulador Predict+', 'Simulación de desgaste y reposición', 'Aquí irá el simulador de vida remanente (TR): escenarios de abrasión y carga, stock en pañol y CD Santiago, y cuándo conviene pedir el repuesto.'],
  ['Gemelo', 'Gemelo Digital', 'Gemelo digital del equipo', 'Aquí irá el gemelo digital 3D del equipo seleccionado, con sus partes, variables reales frente al modelo y alertas.'],
  ['Sensores', 'Dashboard Sensores', 'Dashboard de sensores', 'Aquí irán las señales de los sensores del equipo (vibración, temperatura, presión) y su estado en el tiempo.'],
  ['Pronostico', 'Pronóstico', 'Pronóstico de vida remanente', 'Aquí irá el pronóstico probabilístico de vida remanente y de demanda de repuestos por faena y por equipo.'],
];
for (const [k, tab, ttl, txt] of HOJAS) {
  add('HTML Hoja ' + k, q(\`<div style='\${FONT}height:100vh;box-sizing:border-box;background:\${P};border:1px solid \${B};border-radius:16px;color:\${T};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:40px;gap:14px'><div style='font-size:13px;font-weight:800;letter-spacing:.2em;text-transform:uppercase;color:\${C}'>\${tab}</div><div style='font-size:34px;font-weight:800'>\${ttl}</div><div style='font-size:16px;max-width:760px;line-height:1.6;color:\${T2}'>\${txt}</div><div style='margin-top:10px;padding:6px 16px;border-radius:999px;border:1px solid \${B};font-size:12px;font-weight:700;color:\${MU}'>Hoja en construcción</div></div>\`));
}
`;
rep("// medidas que ya no se usan (mapa y tabla ahora son un visual propio)", card + "\n// medidas que ya no se usan (mapa y tabla ahora son un visual propio)");

// layouts de las hojas nuevas (antes de la hoja Agenda)
const lay = `  ...HOJAS.map(([k, tab]) => {
    const key = { Simulador: 'simu', Gemelo: 'gem', Sensores: 'sen', Pronostico: 'pro' }[k];
    return { name: PG[key], display: tab, visuals: () => [
      ...topBar(PG[key]),
      htmlVisual('HTML Hoja ' + k, 10, 130, 1900, 1140, 2),
    ] };
  }),
  { name: PG.p3, display: 'Agenda y Cobertura', visuals: () => [`;
rep("  { name: PG.p3, display: 'Agenda y Cobertura', visuals: () => [", lay);

// marcadores de tema: tambien las hojas nuevas
rep("['cover', 'p1', 'p2', 'p3'].map(k =>", "['cover', 'p1', 'p2', 'simu', 'gem', 'sen', 'pro', 'p3'].map(k =>");

// pages.json: orden de las pestañas, conservando la pagina activa guardada
const pj = s.indexOf("if (!fs.existsSync(path.join(PAGES, 'pages.json'))) ");
const endpj = s.indexOf('}, null, 2), \'utf8\');', pj) + '}, null, 2), \'utf8\');'.length;
s = s.slice(0, pj) + `{
  const PJ = path.join(PAGES, 'pages.json');
  let active = PG.cover;
  if (fs.existsSync(PJ)) { try { active = JSON.parse(fs.readFileSync(PJ, 'utf8')).activePageName || active; } catch (e) { /* se usa la caratula */ } }
  const order = [PG.cover, PG.p1, PG.p2, PG.simu, PG.gem, PG.sen, PG.pro, PG.p3];
  fs.writeFileSync(PJ, JSON.stringify({
    $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/pagesMetadata/1.1.0/schema.json',
    pageOrder: order, activePageName: active,
  }, null, 2), 'utf8');
}` + s.slice(endpj);
fs.writeFileSync('build.js', s);
console.log('ok');
