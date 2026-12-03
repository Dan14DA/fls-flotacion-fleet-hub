// Agrega SOLO la accion de navegacion a 7 botones de la pagina Flota y SLA (pagina protegida; no se toca nada mas)
const fs = require('fs');
const dir = (require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/FLS-Flotacion.Report/definition/pages/341cf7f7d564616a8fc2/visuals/');
const T = { 'Simulador Predict+': 'a1b2c3d4e5f60718293a', 'Gemelo Digital': 'a1b2c3d4e5f60718293b', 'Dashboard Sensores': 'a1b2c3d4e5f60718293c', 'Pronóstico': 'a1b2c3d4e5f60718293d',
  'Ver pronóstico': 'a1b2c3d4e5f60718293d', 'Ver gemelo digital': 'a1b2c3d4e5f60718293b', 'Simular Desgaste en Predict+': 'a1b2c3d4e5f60718293a' };
let n = 0;
for (const v of fs.readdirSync(dir)) {
  const f = dir + v + '/visual.json';
  const o = JSON.parse(fs.readFileSync(f, 'utf8'));
  if (o.visual.visualType !== 'actionButton') continue;
  const t = (o.visual.objects && o.visual.objects.text || []).find(x => x.selector);
  const lab = t && t.properties && t.properties.text && t.properties.text.expr && t.properties.text.expr.Literal && t.properties.text.expr.Literal.Value;
  const name = lab && lab.replace(/^'|'$/g, '');
  if (!name || !T[name]) continue;
  const lit = x => ({ expr: { Literal: { Value: x } } });
  o.visual.visualContainerObjects = o.visual.visualContainerObjects || {};
  o.visual.visualContainerObjects.visualLink = [{ properties: { show: lit('true'), type: lit("'PageNavigation'"), navigationSection: lit("'" + T[name] + "'"), tooltip: lit("'" + name + "'") } }];
  fs.writeFileSync(f, JSON.stringify(o, null, 2), 'utf8');
  n++; console.log('enlazado:', name, '->', T[name]);
}
console.log('botones enlazados:', n);
