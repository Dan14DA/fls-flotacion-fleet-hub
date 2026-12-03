// Parche 18: menu superior con iconos y en negrita (todas las paginas, incluidas las protegidas)
const fs = require('fs');
const path = require('path');
const PAGES = (require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/FLS-Flotacion.Report/definition/pages');
const ICON = { 'Base Instalada Chile': '🏭', 'Bodegas y Repuestos': '📦', 'Simulador Predict+': '📈', 'Gemelo Digital': '🧊', 'Dashboard Sensores': '📡', 'Pronóstico': '📊', 'Agenda mantenciones': '📅', 'Carátula': '🖼' };
const keyOf = t => Object.keys(ICON).find(k => t.startsWith(k));
for (const d of fs.readdirSync(PAGES)) {
  const vdir = path.join(PAGES, d, 'visuals');
  if (!fs.existsSync(vdir)) continue;
  const tabs = [];
  for (const v of fs.readdirSync(vdir)) {
    const f = path.join(vdir, v, 'visual.json');
    if (!fs.existsSync(f)) continue;
    const j = JSON.parse(fs.readFileSync(f, 'utf8'));
    if (!j.visual || j.visual.visualType !== 'actionButton' || !j.visual.objects || !j.visual.objects.text) continue;
    const def = j.visual.objects.text.find(o => o.selector && o.selector.id === 'default');
    const lit = def && def.properties.text && def.properties.text.expr && def.properties.text.expr.Literal;
    if (!lit) continue;
    const t = lit.Value.replace(/^'|'$/g, '');
    const k = keyOf(t);
    if (!k || (j.position.y !== 84 && k !== 'Carátula')) continue;
    tabs.push({ f, j, def, lit, t, k });
  }
  if (!tabs.length) continue;
  for (const x of tabs) {
    if (!x.t.includes(ICON[x.k])) x.lit.Value = "'" + ICON[x.k] + ' ' + x.t + "'";
    x.def.properties.bold = { expr: { Literal: { Value: 'true' } } };
    const hov = x.j.visual.objects.text.find(o => o.selector && o.selector.id === 'hover');
    if (hov) hov.properties.bold = { expr: { Literal: { Value: 'true' } } };
  }
  // reacomodar las pestanas (derecha = 1900)
  const row = tabs.filter(x => x.k !== 'Carátula').sort((a, b) => a.j.position.x - b.j.position.x);
  const widths = row.map(x => Math.round(x.lit.Value.replace(/^'|'$/g, '').length * 7.4 + 34));
  const R = 1900 - 110 - 8 - 114 - 8 - 230 - 16;   // no se usa; las pestanas terminan donde estaba la ultima
  const end = Math.max(...row.map(x => x.j.position.x + x.j.position.width));
  const total = widths.reduce((a, b) => a + b, 0) + 6 * (row.length - 1);
  let px = end - total;
  row.forEach((x, i) => { x.j.position.x = px; x.j.position.width = widths[i]; px += widths[i] + 6; });
  tabs.forEach(x => fs.writeFileSync(x.f, JSON.stringify(x.j, null, 2)));
  console.log(d, tabs.length, 'botones');
}
