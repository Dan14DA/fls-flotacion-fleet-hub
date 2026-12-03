// Parche 34: repaso de formato (tamaños de numeros, cortes, alineacion y tema claro). Se aplica una vez.
const fs = require('fs'), R = __dirname + '/../';
const go = (f, L) => { let s = fs.readFileSync(R + f, 'utf8').replace(/\r\n/g, '\n'); for (const [a, b, n = 1] of L) { if (s.split(a).length !== n + 1) throw new Error(f + ': hay ' + (s.split(a).length - 1) + ' de ' + a.slice(0, 80)); s = s.split(a).join(b); } return () => fs.writeFileSync(R + f, s); };
if (fs.readFileSync(R + 'tools/build.js', 'utf8').includes('margenes()')) { console.log('ya aplicado'); process.exit(0); }
const L = 'visuals/FlotaInteractiva/style/visual.less', w = [];
w.push(go('tools/build.js', [
  // numeros principales: 31 px en todas las hojas
  ["text-transform:uppercase'>${label}</div><div style='font-size:20px;font-weight:800;font-family:Consolas,monospace;margin-top:2px;color:`) +", "text-transform:uppercase'>${label}</div><div style='font-size:26px;line-height:1.15;font-weight:800;font-family:Consolas,monospace;margin-top:2px;color:`) +"],
  ["<span style='color:#e5e4e2'>●</span> Platinum", "<span style='color:var(--c)'>●</span> Platinum"],
  ["  const vis = L.visuals();\n", `  const vis = L.visuals();
  // margenes(): el tema del informe agrega 14+16 px en vertical y recorta las tarjetas; en estas hojas se dejan solo los laterales
  if ([PG.simu, PG.p3].includes(L.name)) for (const v of vis) if (v.position.y >= 125 && v.visual && v.visual.visualType !== 'actionButton' && !(v.visual.visualContainerObjects || {}).padding) padd(v, 0, 0);
`],
  ["withName(sg(customV('calendario', 10, 430, 1290, 720, 4, CV_FIELDS_AG)), P3.cal)", "withName(sg(padd(customV('calendario', 10, 430, 1290, 720, 4, CV_FIELDS_AG), 0, 0, 16, 0)), P3.cal)"],
  ["customV('dia', 1310, 430, 600, 720, 5,", "customV('dia', 1310, 430, 584, 720, 5,"],
  ["btn(t, 1326 + i * 143, 1102, 135, 34,", "btn(t, 1326 + i * 139, 1102, 131, 34,"],
  ["customV('agexp', 1448, 150, 446, 44, 12,", "customV('agexp', 1434, 146, 444, 42, 12,"],
  ["btn('Detalle Modelo 3D', BDET.x, BDET.y, BDET.w, BDET.h, 40, { size: 9,", "btn('Detalle Modelo 3D', BDET.x, BDET.y, BDET.w, BDET.h, 40, { size: 8.5,"],
]));
w.push(go('tools/botones_paginas.js', [["  // Base Instalada: en la barra", `  // titulo y estado: el margen del tema les cortaba el texto (mismos margenes que en las demas hojas)
  for (const p of [P1, P2]) for (const n of fs.readdirSync(PG + p + '/visuals')) {
    const f = PG + p + '/visuals/' + n + '/visual.json', j = read(f), q = JSON.stringify(j), t = q.includes('_Medidas.HTML Título Flota') ? [8, 0] : q.includes('_Medidas.HTML Estado Sistema') ? [4, 4] : null;
    if (!t) continue;
    const l = x => ({ expr: { Literal: { Value: x + 'D' } } });
    j.visual.visualContainerObjects = { ...j.visual.visualContainerObjects, padding: [{ properties: { top: l(t[0]), bottom: l(t[1]), left: l(16), right: l(16) } }] };
    if (t[0] === 8) { j.position.y = 4; j.position.height = 76; }
    save(f, j);
  }
  // Base Instalada: en la barra`]]));
w.push(go('visuals/FlotaInteractiva/src/visual.ts', [
  ['[8, 17, 23, 10, 9, 9, 5, 12, 7].map', '[7.5, 16.5, 21.5, 9, 8.5, 10, 4.5, 12.7, 9.8].map'],
  ['ev.slice(0, 3).map(', 'ev.slice(0, ev.length > 3 ? 2 : 3).map('],
  ['ev.length - 3', 'ev.length - 2'],
]));
w.push(go('visuals/FlotaInteractiva/src/pronostico.ts', [['const VIO = "#a78bfa";', 'const VIO = "var(--vio)";']]));
w.push(go(L, [
  ['--act2:#1e293b; --act2b:#334155; }', '--act2:#1e293b; --act2b:#334155; --vio:#a78bfa; }'],
  ['--act2:#e2e8f0; --act2b:#cbd5e1; }', '--act2:#e2e8f0; --act2b:#cbd5e1; --vio:#7c3aed; }'],
  ['.fls-sen .sd-k b { font-size: calc(var(--fs) * 21px); font-family: Consolas, monospace; line-height: 1.25;', '.fls-sen .sd-k b { font-size: calc(var(--fs) * 25px); font-family: Consolas, monospace; line-height: 1.15;'],
  ['calc(var(--fs) * 9.5px)', 'calc(var(--fs) * 9.8px)', 2],
  ['margin: 5px 0 3px; font: 700 21px Consolas, monospace;', 'margin: 3px 0 2px; font: 700 31px/1.15 Consolas, monospace; letter-spacing: -.04em;'],
  ['font: 400 11.8px Consolas', 'font: 400 12.6px Consolas'],
  ['.fls-pro .three b { font: 700 22px', '.fls-pro .three b { font: 700 24px'],
  ['font-size: 11px; padding: 0 5px;', 'font-size: 12px; padding: 0 5px;'],
  ['.fls-cal .more { font-family: Consolas, monospace; font-size: 11.5px;', '.fls-cal .more { font-family: Consolas, monospace; font-size: 12px;'],
  ['top: 12px; width: 576px; height: 22px;', 'top: 12px; width: calc(50% - 39px); height: 22px;'],
  ['.fls-all .rs.a { left: 18px; }', '.fls-all .rs.a { left: 17px; }'],
  ['.fls-all .rs.c { left: 638px; }', '.fls-all .rs.c { left: calc(50% + 22px); }'],
]));
w.push(go('visuals/FlotaInteractiva/pbiviz.json', [['1.20.0.0', '1.21.0.0', 2]]), go('visuals/GemeloDigital/pbiviz.json', [['1.1.2.0', '1.1.3.0', 2]]));
w.push(() => { const f = R + 'visuals/GemeloDigital/style/visual.less'; fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/\s*$/, '\n') + '\n/* nota final sobre el fondo de la hoja (oscuro en los dos temas) y rotulos de eje sin cortar */\n.fls-gem > p:last-child { color: #94a3b8 !important; }\n.fls-gem svg { overflow: visible; }\n'); });
// vista previa: clases propias sin choques con los visuales y opcion bm=NN (estado de un marcador)
w.push(go('tools/vista/hoja.html', [
  ['#pg{position:relative;overflow:hidden}.v{position', '#pg{position:relative;overflow:hidden}.vx{position'], ['.v iframe{', '.vx iframe{'], ['.b{display:flex', '.bx{display:flex'],
  ["d.className = 'v'", "d.className = 'vx'"], ["classList.add('b')", "classList.add('bx')"], ["classList.contains('b')", "classList.contains('bx')"], ["querySelectorAll('.v')", "querySelectorAll('.vx')", 2],
  ["if (v.oculto && U.get('ver') !== 'todo') continue;", "const bm = D.bm[U.get('bm')]; if (U.get('ver') !== 'todo' && (bm && v.id in bm ? bm[v.id] : v.oculto)) continue;"],
]));
w.push(go('tools/vista/1_consultas.js', [['const M = [...medidas];', `out.bm = {}; const BD = R + 'FLS-Flotacion.Report/definition/bookmarks/';
for (const f of fs.readdirSync(BD)) if (f.endsWith('.bookmark.json')) { const j = JSON.parse(fs.readFileSync(BD + f)), m = {}; for (const s of Object.values(j.explorationState.sections || {})) for (const [k, v] of Object.entries(s.visualContainers || {})) m[k] = !!(v.singleVisual && v.singleVisual.display); out.bm[f.slice(18, 20)] = m; }
const M = [...medidas];`]]));
w.forEach(f => f()); console.log('ok');
