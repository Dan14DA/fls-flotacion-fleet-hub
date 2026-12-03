// Genera el visual GemeloDigital a partir del codigo del HTML original (asi las formulas y los modelos 3D son los mismos).
// Salidas en visuals/GemeloDigital/src: three_lib.js (three r147 que ya venia embebido), datos3d.ts, gemelo.ts, detalle.ts y style/detalle.less
// Uso: node tools/gen_gemelo.js  &&  cd visuals/GemeloDigital && npx pbiviz package
const fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '..') + '/', V = R + 'visuals/GemeloDigital/';
const ts = require(R + 'visuals/FlotaInteractiva/node_modules/typescript');
const L = fs.readFileSync(R + 'FLS - Flotación_v4.html', 'utf8').split(/\r?\n/);
const die = m => { console.log('ERROR', m); process.exit(1); };
const find = (t, from = 0) => { const i = L.findIndex((l, k) => k >= from && l.includes(t)); if (i < 0) die('no encontrado: ' + t); return i; };
const cut = (a, b) => { const i = find(a); return L.slice(i, find(b, i + 1)).join('\n'); };
const sub = (s, a, b, n = 1) => { const k = s.split(a).length - 1; if (k !== n) die(`esperaba ${n}, hay ${k}: ${String(a).slice(0, 90)}`); return s.split(a).join(b); };

// x.innerHTML = expr  ->  setH(x, expr)   (la certificacion prohibe innerHTML)
const noInner = code => {
  for (;;) {
    const sf = ts.createSourceFile('a.js', code, ts.ScriptTarget.ES2022, true); let hit = null;
    const walk = n => { if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.EqualsToken && ts.isPropertyAccessExpression(n.left) && n.left.name.text === 'innerHTML') hit = n; else ts.forEachChild(n, walk); };
    walk(sf); if (!hit) return code;
    code = code.slice(0, hit.getStart()) + 'setH(' + hit.left.expression.getText() + ', ' + hit.right.getText() + ')' + code.slice(hit.end);
  }
};
const HEAD = '/* eslint-disable */\n// @ts-nocheck\n// GENERADO por tools/gen_gemelo.js desde "FLS - Flotación_v4.html". No editar a mano.\n';

// ---------- visor detallado embebido en base64 ----------
const b64 = L[find('const TW_DETAIL_B64')].match(/"([^"]+)"/)[1];
const D = Buffer.from(b64, 'base64').toString('utf8');
const scripts = [...D.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const libs = scripts.slice(0, -1).join('\n'), app = scripts[scripts.length - 1];
const iOrb = libs.indexOf('( function () {'), iGltf = libs.indexOf('( function () {', iOrb + 20);
if (iOrb < 0 || iGltf < 0) die('librerias');
fs.writeFileSync(V + 'src/three_lib.js', '/* eslint-disable */\n' + libs.slice(0, iOrb) + '\nvar THREE = module.exports;\n' + libs.slice(iOrb, iGltf));
fs.writeFileSync(V + 'src/three_lib.d.ts', 'declare const THREE: any;\nexport = THREE;\n');

// ---------- datos de los modelos detallados ----------
const i0 = find('const TWF = {'), i1 = find('let TW_BASE = null');
fs.writeFileSync(V + 'src/datos3d.ts', HEAD + L.slice(i0, i1).join('\n').replace('const TWF =', 'export const TWF =').replace('const TW_DETAIL =', 'export const TW_DETAIL =').split('flows: function () {').join('flows: function (stream, poly, lerp) {') + '\n');

// ---------- detalle.ts ----------
let body = D.slice(D.indexOf('<header>'), D.indexOf('</footer>') + 9).replace(/\s*<button id="b(Png|Glb)">[^<]*<\/button>/g, '');
let a = app.slice(app.indexOf('(function(){') + 12, app.lastIndexOf('})();'));
a = sub(a, 'const $ = id => document.getElementById(id);', 'const $ = id => box0.querySelector(\'[id="\' + id + \'"]\');');
a = sub(a, 'let dark = true;', 'let dark = !light0, vivo = true, activo = true, cuadro = 0;');
a = sub(a, 'const edgeColor = dark ? 0xffffff : 0x000000;', 'const edgeColor = dark ? 0xffffff : 0x1a2236;');
a = sub(a, "Tu navegador no tiene WebGL disponible.'; return; }", "Este equipo no tiene WebGL disponible.'; return { activar() {}, tema() {}, destroy() {} }; }");
a = sub(a, "document.querySelectorAll('.row')", "box0.querySelectorAll('.row')");
a = sub(a, 'new ResizeObserver(resize).observe($(\'stage\'));', 'const ro = new ResizeObserver(resize); ro.observe($(\'stage\'));');
{ const i = a.indexOf('async function download('), j = a.indexOf('const slug =', i); a = a.slice(0, i) + "async function download(blob, name){ status('Preparando ' + name); let ok = false; try { ok = await bajar(name, new Uint8Array(await blob.arrayBuffer())); } catch (e) { status(e.message); return; } status(ok ? 'Guardado: ' + name : 'No se guardó ' + name + '.'); }\n" + a.slice(j); }
{ const i = a.indexOf("$('bPng').onclick"), j = a.indexOf("$('bJson').onclick"); a = a.slice(0, i) + a.slice(j); }
{ const i = a.indexOf("$('bGlb').onclick"), j = a.indexOf('let t0 = performance.now()'); if (i < 0 || j < i) die('glb'); a = a.slice(0, i) + a.slice(j); }
a = sub(a, 'const LEG = /*__FLOWS__*/[];', 'const LEG = FLOWS(stream, poly, lerp);');
a = sub(a, "document.documentElement.classList.toggle('day', day);", "box0.classList.toggle('day', day);");
a = sub(a, "addEventListener('message', e => { const d = e.data; if (d && d.type === 'fls-theme') setDay(!!d.day); });\n", '');
a = sub(a, "if (window.parent !== window) parent.postMessage({type:'fls-ready'}, '*');\n", '');
a = sub(a, '  requestAnimationFrame(loop); flowTick();', '  if (!vivo || !activo) return;\n  cuadro = requestAnimationFrame(loop); flowTick();');
a = sub(a, '(function loop(){', 'const loop = () => {'); { const i = a.lastIndexOf('})();'); a = a.slice(0, i) + '};\nloop();' + a.slice(i + 5); }
a = sub(a, 'explode = e.target.value / 100;', 'const ex0 = explode; explode = e.target.value / 100 * 3; camera.position.sub(controls.target).multiplyScalar((1 + 1.8 / size * explode) / (1 + 1.8 / size * ex0)).add(controls.target);'); // despiece mas amplio que el original
a = sub(a, 'camera.position.set(center.x + size*1.15, center.y + size*0.7, center.z + size*1.45);', 'const z0 = .78 * (1 + 1.8 / size * explode); camera.position.set(center.x + size*1.15*z0, center.y + size*0.7*z0, center.z + size*1.45*z0);');
a = a.replace(/Math\.random\(\)/g, 'azar()').replace('preserveDrawingBuffer:true', 'preserveDrawingBuffer:false');
a += `
box0.classList.toggle('day', !dark);
return {
  activar(v) { const antes = activo; activo = v; if (v && !antes) loop(); },
  tema(l) { if (dark === l) setDay(l); },
  destroy() { vivo = false; cancelAnimationFrame(cuadro); ro.disconnect(); controls.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
};`;
// "select" y "renderInfo" se reasignan: deben ser variables de funcion (quedan igual que en el original)
fs.writeFileSync(V + 'src/detalle.ts', HEAD + `import * as THREE from "./three_lib";
import { setH, azar } from "./util";
const BODY = ${JSON.stringify(body)};
export function crearDetalle(box0, SPEC, FLOWS, light0, bajar) {
setH(box0, BODY);
` + noInner(a) + '\n}\n');

// ---------- estilos del detalle ----------
let css = D.match(/<style>([\s\S]*?)<\/style>/)[1].replace(/@media[^\n]*\n?/, '').replace(/html,body\{[^}]*\}\n?/, '').replace(/\*\{box-sizing[^}]*\}\n?/, '')
  .replace(':root{', '&{').replace(':root.day{', '&.day{').replace(/^body\{/m, '&{');
css = css.replace(/font-size:(1[1-4])px/g, (m, n) => 'font-size:' + ({ 11: 12.6, 12: 13.2, 13: 14, 14: 14.4 })[n] + 'px').replace('260px 1fr 290px', '300px 1fr 330px').replace('96px 1fr', '112px 1fr');
fs.writeFileSync(V + 'style/detalle.less', '/* GENERADO por tools/gen_gemelo.js */\n.fls-gem .twd {\n' + css + '\n}\n');

// ---------- gemelo.ts ----------
const eq = cut("const EQ_SHADOW =", 'function equipmentSVG(');
let c = cut('// ===== Gemelo digital (prototipo', '// ===== Carátula =====') + '\n' + cut('// ===== Tooltips de cálculo =====', '// ===== Impacto económico =====') + '\n' +
  (() => { const i = find('// ===== Impacto económico ====='), j = find('function twSensInit()', i); let k = j; while (L[k] !== '        }') k++; return L.slice(i, k + 1).join('\n'); })();
c = sub(c, 'const twq = id => document.getElementById(id);', 'const twq = id => root.querySelector(\'[id="\' + id + \'"]\');');
c = sub(c, 'twActive = false, twSyncedSelectionId = null;', 'twActive = true;');
c = sub(c, "setInterval(() => { if (twActive && !twPaused) twStep(true); }, 1000);", 'const reloj = setInterval(() => { if (!twPaused) twStep(true); }, 1000);');
c = sub(c, 'try { v.rd.dispose(); } catch (e) {}', 'try { v.rd.dispose(); v.rd.forceContextLoss(); } catch (e) {}');
// ventana de ayuda de los calculos: dentro del visual, en coordenadas de su raiz
{ const i = c.indexOf('(function () {\n            const tc'), j = c.indexOf('})();', i); if (i < 0) die('tipc');
  c = c.slice(0, i) + `const tc = document.createElement('div'); tc.className = 'tipc'; tc.hidden = true; root.appendChild(tc); let cur = null;
        const tcHide = () => { tc.hidden = true; cur = null; };
        root.addEventListener('mousemove', e => {
            const el = e.target.closest && e.target.closest('[data-t]'); if (!el) { if (cur) tcHide(); return; }
            const key = el.getAttribute('data-t'); if (cur !== key) { setH(tc, key); cur = key; }
            tc.hidden = false; const r = root.getBoundingClientRect(), k = r.width / root.offsetWidth || 1, x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k;
            tc.style.left = Math.max(8, Math.min(x + 14, root.offsetWidth - tc.offsetWidth - 8)) + 'px'; tc.style.top = (y + 18 + tc.offsetHeight > root.offsetHeight ? Math.max(8, y - tc.offsetHeight - 14) : y + 18) + 'px';
        });
        root.addEventListener('mouseleave', tcHide);` + c.slice(j + 5); }
c = c.replace(/Math\.random\(\)/g, 'azar()').replace(/typeof XLSX === 'undefined'/, 'false');
c = c.replace(/TW\.lfName\.replace\('la ', 'la '\)/, 'TW.lfName');
c = c.replace(/<i class="fa-solid fa-coins"><\/i>/, '🪙').replace(/<i class="fa-solid fa-file-excel"><\/i>/, '⬇');
c = sub(c, 'if (!twBuilt) return;', 'if (!twBuilt) return; pintar();');
c = sub(c, "twq('tw-btn-fleet').classList.toggle('hidden', !twCtx);", '');
// el original leia mal las fechas dd-mm-aaaa (las que guarda Excel en español) y los numeros con punto de miles
c = sub(c, "let t = ti >= 0 && c[ti] ? Date.parse(c[ti].trim().replace(' ', 'T')) : NaN; if (isNaN(t)) t = ti >= 0 && c[ti] && !isNaN(num(c[ti])) ? num(c[ti]) * 36e5 : k * 36e5;", "const t = ti >= 0 && c[ti] && c[ti].trim() ? fechaCsv(c[ti]) : k * 36e5;");
c = sub(c, "const num = s => parseFloat(String(s).replace(',', '.')), R = [];", "const num = s => parseFloat((/[.].*,/.test(s) ? String(s).replace(/[.]/g, '') : String(s)).replace(',', '.')), R = [];");
c = sub(c, "twq('tw-smsg').textContent = ok ? 'Ejemplo descargado.' : 'Descarga cancelada.'; };", "twq('tw-smsg').textContent = ok === true ? 'Ejemplo descargado.' : ok || 'Descarga cancelada.'; };");
c = sub(c, "'text/csv;charset=utf-8');", "'text/csv;charset=utf-8').catch(e => e.message);");
c = sub(c, 'twCostInit(); twSensInit();', 'twCostInit(); twSensInit(); avisaTipo(TW.key);');
// los datos de ejemplo vienen cargados, para que la hoja no quede con un espacio vacio
{ const i = c.lastIndexOf('}'); c = c.slice(0, i) + "    twRunSens(twGenSample(), 'datos de ejemplo'); }"; }
// los segundos que el 3D pide en rad/s quedan igual; la camara se comparte entre los dos visores
let html = cut('<main id="tab-view-twin"', '</main>').replace(/<main[^>]*>/, '');
{ const i = html.indexOf('<div class="flex flex-wrap gap-2">'), j = html.indexOf('</section>', i); html = html.slice(0, i) + html.slice(j); } // los botones de navegacion son nativos
const ICO = { cube: '🧊', sliders: '🎚️', 'code-compare': '⚖️', 'satellite-dish': '📡', 'file-csv': '📄', flask: '🧪', download: '⬇' };
html = html.replace(/<i class="fa-solid fa-([a-z-]+)[^"]*"><\/i>/g, (m, n) => ICO[n] || die('icono ' + n)).replace(/ onclick="([^"]+)"/g, (m, f) => ` data-act="${f.replace(/\(.*/, '')}" data-arg="${(f.match(/'([^']*)'/) || [])[1] || ''}"`).replace(/ onchange="[^"]*"/g, '').replace(/\n\s+/g, '\n');
if (/ on[a-z]+=/.test(html + c.replace(/on(click|change|input|load|error|mouse\w+)\b/g, ''))) console.log('aviso: quedan on*=');
fs.writeFileSync(V + 'src/gemelo.ts', HEAD + `import * as THREE from "./three_lib";
import { TWF } from "./datos3d";
import { setH, azar, fechaCsv } from "./util";
import { XLSX } from "./xlsx";
const HTML = ${JSON.stringify(html)};
export function crearGemelo(root, twDownload, avisaTipo) {
        setH(root, HTML);
${noInner(eq)}
${noInner(c)}
        function pintar() { root.querySelectorAll('input[type=range]').forEach(r => r.style.setProperty('--pc', (r.value - r.min) / (r.max - r.min) * 100 + '%')); }
        root.addEventListener('input', pintar);
        const ACT = { twTogglePause, twChangeImpellers, twReset, twSetMode };
        root.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-act]'); if (b && ACT[b.dataset.act]) ACT[b.dataset.act](b.dataset.arg || undefined); });
        twq('tw-eq').onchange = e => twSetEquip(e.target.value);

        function abrir(item) {
            TW = TWS[item.eqKey]; twVC.ds = TW.cam.ds;
            twBuild(); twCtx = item; twUpdateCtx(); twR.w = twT.w = twClamp(100 - item.tr, 0, 100); twStep(false);
        }
        let ult = null;
        return {
            // seg: "tag|faena|tr|clave de equipo" del equipo en seguimiento, o "-"
            update(seg, light) {
                
                if (seg === ult) return;
                const habia = ult !== null && ult !== '-'; ult = seg;
                const [pn, faena, tr, eqKey] = String(seg).split('|');
                if (eqKey && TWS[eqKey]) { abrir({ pn, faena, tr: +tr, eqKey }); }
                else if (!twBuilt) { twVC.ds = TW.cam.ds; twBuild(); } else if (habia) twReset();
            },
            destroy() { clearInterval(reloj); twActive = false; twDisposeViewers(); },
            prueba: { calc: (st, iv, f) => twCalc(st, iv, f, false), equipo: k => { TW = TWS[k]; }, analiza: twAnalyze, muestra: twGenSample, lee: twParseCsv, tipos: () => TWS, real: () => twR },
        };
}
`);
console.log('ok', (fs.statSync(V + 'src/three_lib.js').size / 1024 | 0) + ' KB three');
