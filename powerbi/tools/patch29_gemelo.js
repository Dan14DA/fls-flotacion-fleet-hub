// Parche 29: hoja Gemelo Digital (visual propio GemeloDigital, con three.js, separado para no cargar el 3D en las otras hojas).
// Agrega la pagina y las medidas a build.js, la etiqueta de seguimiento a patch27 y registra/instala el visual en el informe. Idempotente.
const fs = require('fs'), { execSync } = require('child_process');
const R = (require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/'), G = 'gemeloDigital4C1D7A90E2B84F6FA35D0C9B71E8F246';
const die = m => { console.log('NO ENCONTRADO:', m); process.exit(1); };

let s = fs.readFileSync(R + 'tools/build.js', 'utf8');
if (!s.includes('Tema Gem Equipo')) {
  const ins = (a, b) => { if (s.split(a).length !== 2) die(a.slice(0, 70)); s = s.replace(a, () => b); };
  const t0 = s.split('\n').find(l => l.startsWith("add('Tema Pron Equipo'")); if (!t0) die('Tema Pron Equipo');
  ins(t0, t0 + `
// "tag|faena|TR|clave de equipo" del equipo en seguimiento; "-" si no hay. El visual del gemelo solo usa medidas.
add('Tema Gem Equipo', \`IF(HASONEVALUE(Flota[Tag]),
    VAR k = LOOKUPVALUE(DimModelo[Equipo_Key], DimModelo[Modelo], SELECTEDVALUE(Flota[Modelo]))
    RETURN VALUES(Flota[Tag]) & "|" & SELECTEDVALUE(Flota[Faena]) & "|" & SELECTEDVALUE(Flota[TRPct]) & "|" & k, "-")\`, 'Tema');
add('Tema Texto Gem', \`IF([Tema Claro], "claro", "oscuro")\`, 'Tema');`);
  ins('const CV_FIELDS_SEN = {', "const CV_FIELDS_GEM = { seg: ['_Medidas', 'Tema Gem Equipo', 'M'], tema: ['_Medidas', 'Tema Texto Gem', 'M'] };\nconst CV_FIELDS_SEN = {");
  ins("  ...HOJAS.filter(h => !['Simulador', 'Sensores', 'Pronostico'].includes(h[0]))", `  { name: PG.gem, display: 'Gemelo Digital', height: 3775,
    visuals: () => {
      const v = customV('gemelo', 10, 130, 1900, 3635, 3, CV_FIELDS_GEM);
      v.visual.visualType = '${G}'; delete v.visual.objects;
      v.visual.visualContainerObjects.visualHeader = [{ properties: { show: lit('false') } }];
      return [...topBar(PG.gem), v];
    } },
  ...HOJAS.filter(h => !['Simulador', 'Sensores', 'Pronostico', 'Gemelo'].includes(h[0]))`);
  fs.writeFileSync(R + 'tools/build.js', s);
}
let p = fs.readFileSync(R + 'tools/patch27_seguimiento.js', 'utf8');
if (!p.includes('GEM =')) {
  const a = "PRO = 'a1b2c3d4e5f60718293d';", b = "'syncrt', 700, 14, 460, 48, 62));"; if (!p.includes(a) || !p.includes(b)) die('patch27');
  p = p.replace(a, "PRO = 'a1b2c3d4e5f60718293d', GEM = 'a1b2c3d4e5f60718293b';").replace(b, b + "\nput(GEM, visual('7f7f7f7f7f7f7f7f7f04', 'syncrx', 700, 14, 460, 48, 62));");
  fs.writeFileSync(R + 'tools/patch27_seguimiento.js', p);
}
// instala el paquete compilado mas reciente
const dist = R + 'visuals/GemeloDigital/dist/', pk = fs.readdirSync(dist).filter(f => f.endsWith('.pbiviz')).sort().pop(), dst = R + 'FLS-Flotacion.Report/CustomVisuals/' + G + '/';
fs.rmSync(dst, { recursive: true, force: true }); fs.mkdirSync(dst, { recursive: true });
execSync(`unzip -qo "${dist + pk}" -d "${dst}"`);
const rf = R + 'FLS-Flotacion.Report/definition/report.json', j = JSON.parse(fs.readFileSync(rf, 'utf8'));
if (!j.resourcePackages.some(x => x.name === G)) {
  j.resourcePackages.push({ name: G, type: 'CustomVisual', items: [{ name: G + '.pbiviz.json', path: G + '.pbiviz.json', type: 'CustomVisualMetadata' }] });
  fs.writeFileSync(rf, JSON.stringify(j, null, 2));
}
console.log('ok', pk);
