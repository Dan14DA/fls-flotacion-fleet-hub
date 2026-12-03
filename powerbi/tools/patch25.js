// Parche 25: boton nativo "Cerrar" (accion Volver) sobre la cabecera del dashboard de sensores
const fs = require('fs');
let s = fs.readFileSync('build.js', 'utf8');
if (s.includes("btn('Cerrar ✕'")) { console.log('ya aplicado'); process.exit(0); }
fs.copyFileSync('build.js', 'build.bak_antes_cerrar.js');
const a = "      (() => { const v = customV('sensores', 10, 130, 1900, 1140, 3, CV_FIELDS_SEN); v.visual.visualContainerObjects.visualHeader = [{ properties: { show: lit('false') } }]; return v; })(),\n";
if (!s.includes(a)) { console.log('NO ENCONTRADO'); process.exit(1); }
s = s.replace(a, a + "      // el hueco de la cabecera del visual (x 1809.8, y 138.2, 88 x 26.4) lo ocupa este boton nativo: vuelve a la hoja anterior\n      btn('Cerrar ✕', 1810, 138, 88, 27, 40, { action: 'Back', size: 8.5, radius: 9, bold: true, fill: '#003366', color: '#ffffff', line: '#0e6a82', hover: '#0b5aa8' }),\n");
fs.writeFileSync('build.js', s);
console.log('ok');
