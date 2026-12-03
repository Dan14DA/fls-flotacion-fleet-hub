// Vista previa, paso 3: capturas de las hojas en datos/cap_<n>_<tema>.png e informe en datos/revision.json. Uso: node 3_capturas.js [n,n,...] (servidor de pruebas encendido)
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const E = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', PORT = 9333, W = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const dir = path.join(os.tmpdir(), 'edge_vista_' + process.pid), b = spawn(E, ['--headless=new', '--hide-scrollbars', '--enable-unsafe-swiftshader', '--no-first-run', '--user-data-dir=' + dir, '--remote-debugging-port=' + PORT, 'about:blank'], { stdio: 'ignore' });
  let t; for (let i = 0; i < 60 && !t; i++) { await W(250); try { t = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(x => x.type === 'page'); } catch { } }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const esp = {};
  ws.onmessage = m => { const j = JSON.parse(m.data); if (esp[j.id]) { esp[j.id](j); delete esp[j.id]; } };
  const cmd = (method, params = {}) => new Promise(r => { const n = ++id; esp[n] = r; ws.send(JSON.stringify({ id: n, method, params })); });
  const ev = async x => { const r = await cmd('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); return r.result && r.result.result ? r.result.result.value : undefined; };
  const P = JSON.parse(fs.readFileSync(__dirname + '/datos/paginas.json')).pages, sel = (process.argv[2] || P.map((_, i) => i).join()).split(',').map(Number), F = __dirname + '/datos/revision.json', out = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F)) : {};
  for (const i of sel) for (const tema of ['oscuro', 'claro']) {
    await cmd('Emulation.setDeviceMetricsOverride', { width: P[i].w, height: P[i].h, deviceScaleFactor: 1, mobile: false });
    await cmd('Page.navigate', { url: `http://localhost:8766/tools/vista/hoja.html?p=${i}&t=${tema}${process.argv[3] ? '&' + process.argv[3] : ''}` });
    let ok; for (let k = 0; k < 60 && !ok; k++) { await W(250); ok = await ev('window.listo && String(window.listo)'); } await W(i === 4 || i === 5 ? 5000 : 1500);
    out[P[i].name + ' ' + tema] = { listo: ok, err: await ev('ERR'), revisa: await ev('revisa()'), grandes: tema === 'oscuro' ? await ev('grandes()') : undefined };
    const r = await cmd('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true }); fs.writeFileSync(`${__dirname}/datos/cap_${i}_${tema}.png`, Buffer.from(r.result.data, 'base64')); console.log(i, tema, ok);
  }
  fs.writeFileSync(F, JSON.stringify(out, null, 1)); await cmd('Browser.close'); ws.close(); await W(500); b.kill(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
