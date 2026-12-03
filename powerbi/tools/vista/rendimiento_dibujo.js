// Mide el dibujo de cada hoja (JS, hasta estar lista, elementos, memoria, CPU en reposo) y como crecen los visuales propios con mas filas. Servidor de pruebas encendido.
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const E = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', PORT = 9334, W = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = spawn(E, ['--headless=new', '--hide-scrollbars', '--no-first-run', '--enable-precise-memory-info', '--user-data-dir=' + path.join(os.tmpdir(), 'edge_rend_' + process.pid), '--remote-debugging-port=' + PORT, 'about:blank'], { stdio: 'ignore' });
  let t; for (let i = 0; i < 60 && !t; i++) { await W(250); try { t = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(x => x.type === 'page'); } catch { } }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const esp = {}; ws.onmessage = m => { const j = JSON.parse(m.data); if (esp[j.id]) { esp[j.id](j.result); delete esp[j.id]; } };
  const cmd = (method, params = {}) => new Promise(r => { const n = ++id; esp[n] = r; ws.send(JSON.stringify({ id: n, method, params })); });
  const ev = async x => { const r = await cmd('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); return r.exceptionDetails ? 'ERR ' + JSON.stringify(r.exceptionDetails).slice(0, 300) : r.result.value; };
  const met = async () => Object.fromEntries((await cmd('Performance.getMetrics')).metrics.map(m => [m.name, m.value])); await cmd('Performance.enable');
  const P = JSON.parse(fs.readFileSync(__dirname + '/datos/paginas.json')).pages;
  const abre = async q => { await cmd('Page.navigate', { url: 'about:blank' }); await W(300); const a = await met(); await cmd('Page.navigate', { url: 'http://localhost:8766/tools/vista/hoja.html?' + q }); let ok; for (let k = 0; k < 200 && !ok; k++) { await W(50); ok = await ev('window.listo && String(window.listo)'); } await W(1500); const c = await met(); return { ok, js: Math.round((c.ScriptDuration) * 1000), lay: Math.round((c.LayoutDuration + c.RecalcStyleDuration) * 1000), nodos: c.Nodes, mb: Math.round(c.JSHeapUsedSize / 1e6) }; };
  console.log('HOJA | JS ms | estilo y disposicion ms | nodos | MB | CPU en reposo % | visual propio mas lento');
  for (let i = 0; i < P.length; i++) {
    await cmd('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
    await abre('p=' + i); const r = await abre('p=' + i), a = await met(); await W(5000); const c = await met(); const tt = await ev('JSON.stringify((window.TT||[]).sort((a,b)=>b[1]-a[1]).slice(0,2))');
    console.log([P[i].name, r.js, r.lay, r.nodos, r.mb, ((c.TaskDuration - a.TaskDuration) / 5 * 100).toFixed(1), tt].join(' | '));
  }
  console.log('CRECIMIENTO (filas x N): primer dibujo ms / actualizar ms / nodos');
  for (const [modo, p] of [['tabla', 1], ['mapa', 1], ['calendario', 8], ['programa', 8], ['sensores', 6], ['pronostico', 7]]) for (const x of [1, 10, 50]) {
    if (modo === 'sensores' && x === 50) continue;
    await abre('p=' + p); console.log(modo, 'x' + x, await ev(`crece('${modo}',${x})`));
  }
  await cmd('Browser.close'); await W(300); b.kill(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
