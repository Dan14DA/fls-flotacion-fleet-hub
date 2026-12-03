// Visual propio v1.9: dashboard de sensores con letra legible (como las otras hojas) y hueco para el boton nativo "Cerrar"
const fs = require('fs');
const F = (require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/visuals/FlotaInteractiva/');
let ts = fs.readFileSync(F + 'src/visual.ts', 'utf8');
let ls = fs.readFileSync(F + 'style/visual.less', 'utf8');
if (ls.includes('--fs: 1.55;')) { console.log('ya aplicado'); process.exit(0); }
fs.writeFileSync(F + 'src/visual.bak_v18.ts', ts);
fs.writeFileSync(F + 'style/visual.bak_v18.less', ls);
const repT = (a, b) => { if (!ts.includes(a)) { console.log('NO ENCONTRADO (ts):', a.slice(0, 90)); process.exit(1); } ts = ts.split(a).join(b); };
const repL = (a, b) => { if (!ls.includes(a)) { console.log('NO ENCONTRADO (less):', a.slice(0, 90)); process.exit(1); } ls = ls.split(a).join(b); };

// ---- estilos: letra mas grande (como las otras hojas), mapa mas ancho y tarjetas mas anchas
repL('--fs: 1;', '--fs: 1.55;');
repL('grid-template-columns: 340px minmax(0, 1fr)', 'grid-template-columns: 400px minmax(0, 1fr)');
repL('repeat(auto-fill, minmax(236px, 1fr))', 'repeat(auto-fill, minmax(290px, 1fr))');
repL('.fls-sen .sd-svg .map-lbl { fill: var(--map-muted); font-size: 9px;', '.fls-sen .sd-svg .map-lbl { fill: var(--map-muted); font-size: 10px;');
repL('.fls-sen .sd-svg .map-reg { fill: var(--map-reg); font-size: 7.5px;', '.fls-sen .sd-svg .map-reg { fill: var(--map-reg); font-size: 8px;');
repL('.fls-sen .sd-fa text { fill: var(--map-text); font-size: 10.5px;', '.fls-sen .sd-fa text { fill: var(--map-text); font-size: 12.5px;');
repL('width: min(540px, 100%)', 'width: min(640px, 100%)');
repL('.fls-sen .sd-snv { font-size: calc(var(--fs) * 10.5px); color: var(--sd-sub); font-family: Consolas, monospace; margin: 2px 0 3px; }', '.fls-sen .sd-snv { font-size: calc(var(--fs) * 10.5px); color: var(--sd-sub); font-family: Consolas, monospace; margin: 2px 0 3px; white-space: normal; line-height: 1.35; }');

// ---- mapa: el viewBox ya no necesita tanto espacio a la izquierda y se extiende a la derecha para las etiquetas grandes
repT('viewBox="-90 0 521 732" preserveAspectRatio="xMidYMid meet"><rect x="-90" y="0" width="521" height="732" fill="var(--map-sea)"/>', 'viewBox="-50 0 500 732" preserveAspectRatio="xMidYMid meet"><rect x="-50" y="0" width="500" height="732" fill="var(--map-sea)"/>');
repT('<line class="grat" x1="-90" x2="431" y1="${y}" y2="${y}"/>', '<line class="grat" x1="-50" x2="450" y1="${y}" y2="${y}"/>');
repT('<line class="reg-line" x1="-90" x2="431" y1="${y}" y2="${y}" clip-path="url(#sd-clip)"/>', '<line class="reg-line" x1="-50" x2="450" y1="${y}" y2="${y}" clip-path="url(#sd-clip)"/>');

// ---- grafico del panel de detalle: texto mas grande
repT('font-size="9" fill="var(--tw-muted)">${t}</text>`;\n        let s = "";\n        for (let j = 0; j < 4; j++)', 'font-size="12" fill="var(--tw-muted)">${t}</text>`;\n        let s = "";\n        for (let j = 0; j < 4; j++)');
repT('T(X0, H + 8, "−120 min", "start") + T((X0 + W - 6) / 2, H + 8, "−60 min", "middle") + T(W - 6, H + 8, "ahora", "end");', 'T(X0, H + 14, "−120 min", "start") + T((X0 + W - 6) / 2, H + 14, "−60 min", "middle") + T(W - 6, H + 14, "ahora", "end");');
repT('<svg viewBox="0 0 ${W} ${H + 12}" role="img"', '<svg viewBox="0 0 ${W} ${H + 18}" role="img"');
repT('T(X0 - 5, +y + 3, v.toFixed(d), "end")', 'T(X0 - 5, +y + 4, v.toFixed(d), "end")');
repT('T(W - 8, Y(al) - 3, "límite", "end")', 'T(W - 8, Y(al) - 4, "límite", "end")');
repT('W = 460, H = 112, X0 = 42, Y0 = 8;', 'W = 460, H = 112, X0 = 46, Y0 = 8;');

// ---- cabecera: el boton "Cerrar" es nativo (accion Volver); aqui queda solo el hueco
repT('<button class="sd-btn pri" type="button" data-a="x">Cerrar ✕</button></div></div>', '<button class="sd-btn pri" type="button" id="sd-xslot" data-a="x" style="visibility:hidden">Cerrar ✕</button></div></div>');

fs.writeFileSync(F + 'src/visual.ts', ts);
fs.writeFileSync(F + 'style/visual.less', ls);
const p = JSON.parse(fs.readFileSync(F + 'pbiviz.json', 'utf8'));
p.visual.version = '1.9.0.0'; p.version = '1.9.0.0';
fs.writeFileSync(F + 'pbiviz.json', JSON.stringify(p, null, 2));
console.log('ok');
