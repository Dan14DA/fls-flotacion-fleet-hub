// Parche 19: pagina Simulador Predict+
const fs = require('fs');
let s = fs.readFileSync('build.js', 'utf8');
if (s.includes('HTML Sim Curva')) { console.log('ya aplicado'); process.exit(0); }
fs.copyFileSync('build.js', 'build.bak_antes_sim.js');
const fail = m => { console.log('NO ENCONTRADO:', m); process.exit(1); };
{
  const a = s.indexOf('// medidas que ya no se usan (mapa y tabla');
  if (a < 0) fail('marcador');
  s = s.slice(0, a) + fs.readFileSync('sim_block.js', 'utf8') + '\n' + s.slice(a);
}
{
  const a = s.indexOf('  ...HOJAS.map(([k, tab]) => {');
  if (a < 0) fail('HOJAS.map');
  s = s.slice(0, a) + fs.readFileSync('layout_sim_entry.js', 'utf8') + s.slice(a);
  s = s.replace('  ...HOJAS.map(([k, tab]) => {', "  ...HOJAS.filter(h => h[0] !== 'Simulador').map(([k, tab]) => {");
}
fs.writeFileSync('build.js', s);
console.log('ok');
