/* eslint-disable */
// @ts-nocheck
// GENERADO por tools/gen_gemelo.js desde "FLS - Flotación_v4.html". No editar a mano.
import * as THREE from "./three_lib";
import { setH, azar } from "./util";
const BODY = "<header>\n  <h1 id=\"title\"></h1>\n  <span class=\"sub\" id=\"desc\"></span>\n  <span id=\"chips\"></span>\n  <span class=\"sub\" id=\"dims\" style=\"margin-left:auto\"></span>\n</header>\n<main>\n  <aside id=\"tree\" aria-label=\"Jerarquía de partes\"></aside>\n  <section id=\"stage\"><canvas id=\"cv\" tabindex=\"0\" aria-label=\"Modelo 3D interactivo\"></canvas><div id=\"tip\"></div><div id=\"status\"></div></section>\n  <aside id=\"info\" aria-live=\"polite\"><div id=\"infoBox\"></div><div id=\"spares\"></div></aside>\n</main>\n<footer>\n  <label>Despiece <input type=\"range\" id=\"explode\" min=\"0\" max=\"100\" value=\"0\"></label>\n  <label>Corte <select id=\"axis\"><option value=\"x\">X</option><option value=\"y\" selected>Y</option><option value=\"z\">Z</option></select>\n    <input type=\"range\" id=\"section\" min=\"0\" max=\"100\" value=\"100\"></label>\n  <span class=\"sep\"></span>\n  <button id=\"bXray\">Rayos X</button>\n  <button id=\"bWire\">Malla</button>\n  <button id=\"bEdges\" class=\"on\">Aristas</button>\n  <button id=\"bIso\">Aislar</button>\n  <button id=\"bSens\">Sensores</button>\n  <button id=\"bSpin\">Girar</button>\n  <span class=\"sep\"></span>\n  <button id=\"bReset\">Vista inicial</button>\n  <button id=\"bJson\">Spec JSON</button>\n</footer>";
export function crearDetalle(box0, SPEC, FLOWS, light0, bajar) {
setH(box0, BODY);

const $ = id => box0.querySelector('[id="' + id + '"]');
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
let dark = !light0, vivo = true, activo = true, cuadro = 0;
const ACCENT = 0x1D9E75;

$('title').textContent = SPEC.meta.name;
$('desc').textContent = SPEC.meta.description || '';
['domain','lod','version'].forEach(k => { if (SPEC.meta[k]) $('chips').appendChild(el('span','chip',(k==='version'?'v':'')+SPEC.meta[k])); });

const cv = $('cv');
let renderer;
try { renderer = new THREE.WebGLRenderer({canvas:cv, antialias:true, alpha:true, preserveDrawingBuffer:false}); }
catch(e){ $('status').textContent = 'Este equipo no tiene WebGL disponible.'; return { activar() {}, tema() {}, destroy() {} }; }
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.8;
renderer.localClippingEnabled = true;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, 0.01, 500);
const controls = new THREE.OrbitControls(camera, cv);
controls.enableDamping = true;

function makeEnv(){
  const s = new THREE.Scene();
  const sph = new THREE.Mesh(new THREE.SphereGeometry(50,32,16), new THREE.MeshBasicMaterial({side:THREE.BackSide, vertexColors:true}));
  const pos = sph.geometry.attributes.position, cols = [];
  const c0 = new THREE.Color(0x30333a), c1 = new THREE.Color(0xdde4ec);
  for (let i=0;i<pos.count;i++){ const c = new THREE.Color().lerpColors(c0,c1,(pos.getY(i)/50+1)/2); cols.push(c.r,c.g,c.b); }
  sph.geometry.setAttribute('color', new THREE.Float32BufferAttribute(cols,3));
  s.add(sph);
  const lm = new THREE.MeshBasicMaterial({color:new THREE.Color().setRGB(5,5,5)});
  [[0,32,10,34,2,34],[-38,10,0,2,16,30],[38,12,6,2,12,26]].forEach(a => { const m = new THREE.Mesh(new THREE.BoxGeometry(a[3],a[4],a[5]), lm); m.position.set(a[0],a[1],a[2]); s.add(m); });
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(s, 0.02); pm.dispose();
  return rt.texture;
}
scene.environment = makeEnv();
scene.add(new THREE.HemisphereLight(0xffffff, 0x556070, 0.35));
const sun = new THREE.DirectionalLight(0xffffff, 0.9); sun.position.set(4,8,6); scene.add(sun);

const clip = new THREE.Plane(new THREE.Vector3(0,-1,0), 1e6);
const clipArr = [clip];

function lathe(pr){ return new THREE.LatheGeometry(pr.map(p => new THREE.Vector2(p[0],p[1])), 48); }
function makeGeometry(g){
  switch (g.type){
    case 'box': return new THREE.BoxGeometry(g.size[0], g.size[1], g.size[2]);
    case 'cylinder': {
      const h = g.from ? new THREE.Vector3(...g.to).distanceTo(new THREE.Vector3(...g.from)) : g.height;
      if (g.innerRadius){ const ro=g.radius, ri=g.innerRadius; return lathe([[ri,-h/2],[ro,-h/2],[ro,h/2],[ri,h/2],[ri,-h/2]]); }
      const rt = g.radiusTop !== undefined ? g.radiusTop : g.radius, rb = g.radiusBottom !== undefined ? g.radiusBottom : g.radius;
      return new THREE.CylinderGeometry(rt, rb, h, 48);
    }
    case 'cone': return new THREE.ConeGeometry(g.radius, g.height, 48);
    case 'sphere': return new THREE.SphereGeometry(g.radius, 32, 24);
    case 'capsule': return new THREE.CapsuleGeometry(g.radius, g.length, 8, 24);
    case 'torus': return new THREE.TorusGeometry(g.radius, g.tube, 24, 64);
    case 'extrude': {
      const sh = new THREE.Shape(g.profile.map(p => new THREE.Vector2(p[0],p[1])));
      const geo = new THREE.ExtrudeGeometry(sh, {depth:g.depth, bevelEnabled:false});
      geo.translate(0,0,-g.depth/2); return geo;
    }
    case 'lathe': return lathe(g.profile);
  }
  throw new Error('geometría desconocida: ' + g.type);
}

const sysById = {}; SPEC.systems.forEach(s => sysById[s.id] = s);
const group = new THREE.Group(); scene.add(group);
const parts = [];
const edgeColor = dark ? 0xffffff : 0x1a2236;
SPEC.parts.forEach(p => {
  const g = p.geometry, m = p.material || {};
  const op = m.opacity !== undefined ? m.opacity : 1;
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(m.color || sysById[p.system].color || '#8a8f98'),
    metalness: m.metalness !== undefined ? m.metalness : 0.2,
    roughness: m.roughness !== undefined ? m.roughness : 0.6,
    side: (g.type==='lathe' || g.type==='extrude' || op<1 || g.innerRadius) ? THREE.DoubleSide : THREE.FrontSide,
    clippingPlanes: clipArr, polygonOffset:true, polygonOffsetFactor:1, polygonOffsetUnits:1
  });
  const geo = makeGeometry(g);
  const mesh = new THREE.Mesh(geo, mat);
  if (g.type==='cylinder' && g.from){
    const a = new THREE.Vector3(...g.from), b = new THREE.Vector3(...g.to);
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), b.clone().sub(a).normalize());
  } else {
    mesh.position.set(...p.position);
    const r = (p.rotation || [0,0,0]).map(d => d*Math.PI/180);
    mesh.rotation.set(r[0], r[1], r[2], 'XYZ');
  }
  mesh.name = p.id;
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 35),
    new THREE.LineBasicMaterial({color:edgeColor, transparent:true, opacity:0.28, clippingPlanes:clipArr}));
  mesh.add(edges);
  let cap = null;
  if (op >= 0.999 && mat.side === THREE.FrontSide){
    cap = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({color: mat.color.clone().multiplyScalar(0.55), side: THREE.BackSide, clippingPlanes: clipArr}));
    mesh.add(cap);
  }
  group.add(mesh);
  parts.push({p, mesh, edges, mat, cap, baseOpacity:op, hidden:false, sensors:[], base:mesh.position.clone(), dir:new THREE.Vector3()});
});
const byId = {}; parts.forEach(ps => byId[ps.p.id] = ps);

group.updateMatrixWorld(true);
const bbox = new THREE.Box3().setFromObject(group);
const center = bbox.getCenter(new THREE.Vector3());
const size3 = bbox.getSize(new THREE.Vector3());
const size = Math.max(size3.x, size3.y, size3.z);
$('dims').textContent = 'Dimensiones: ' + [size3.x,size3.y,size3.z].map(v => Math.round(v*1000)).join(' × ') + ' mm (X × Y × Z)';

parts.forEach(ps => {
  const b = new THREE.Box3().setFromObject(ps.mesh);
  ps.center = b.getCenter(new THREE.Vector3());
  ps.size = b.getSize(new THREE.Vector3());
  if (ps.p.explode) ps.dir.set(...ps.p.explode);
  else { ps.dir.copy(ps.center).sub(center); if (ps.dir.length() < 1e-6) ps.dir.set(0,1,0); ps.dir.normalize().multiplyScalar(size*0.3); }
});

let grid;
function mkGrid(){ if (grid){ scene.remove(grid); grid.geometry.dispose(); } grid = new THREE.GridHelper(Math.ceil(size*3), 24, dark?0x3a4a66:0xa9b8cc, dark?0x1e2d4a:0xd2dce8); grid.position.set(center.x, bbox.min.y - 0.001, center.z); grid.material.transparent = true; grid.material.opacity = 0.7; scene.add(grid); }
mkGrid();

const markers = [];
const markerGroup = new THREE.Group(); markerGroup.visible = false; scene.add(markerGroup);
parts.forEach(ps => ((ps.p.twin || {}).sensors || []).forEach(s => {
  const mk = new THREE.Mesh(new THREE.SphereGeometry(size*0.011, 16, 12), new THREE.MeshBasicMaterial({color:0x1D9E75, depthTest:false, transparent:true, opacity:0.95}));
  mk.renderOrder = 10;
  const wp = s.position ? new THREE.Vector3(...s.position) : ps.center.clone();
  mk.userData = {sensor:s, part:ps, local:wp.clone().sub(ps.base)};
  mk.position.copy(wp);
  markerGroup.add(mk); markers.push(mk); ps.sensors.push(s);
}));

let selected = null, xray = false, wire = false, edgesOn = true, iso = false, sensOn = false, spin = false, explode = 0;
const hiddenSys = new Set();

function applyState(){
  parts.forEach(ps => {
    const sel = ps === selected;
    let op = ps.baseOpacity;
    if (xray) op = (ps.p.system==='PRC' || ps.p.system==='IMP' || /^(FLD-RNG-02|FLD-NZI-|DSC-PLT-|W2-STA|F[12]-STA|M[12]-STA|C-SPG|C-WRG|R-LAM|R-RNG)/.test(ps.p.id)) ? op : Math.min(op, 0.09);
    if (iso && selected && !sel) op = Math.min(op, 0.07);
    ps.mat.opacity = op; ps.mat.transparent = op < 0.999; ps.mat.depthWrite = op > 0.5;
    ps.mat.wireframe = wire;
    if (ps.cap) ps.cap.visible = op >= 0.999 && !wire;
    const shell = xray && !(ps.p.system==='PRC' || ps.p.system==='IMP' || /^(FLD-RNG-02|FLD-NZI-|DSC-PLT-|W2-STA|F[12]-STA|M[12]-STA|C-SPG|C-WRG|R-LAM|R-RNG)/.test(ps.p.id)); const ghost = iso && selected && !sel; ps.mat.visible = !shell && !ghost;
    ps.mat.emissive.setHex(sel ? ACCENT : 0x000000); ps.mat.emissiveIntensity = sel ? 0.55 : 0;
    const vis = !ps.hidden && !hiddenSys.has(ps.p.system);
    ps.mesh.visible = vis;
    ps.edges.visible = (edgesOn || shell || ghost) && !wire && (op > 0.3 || shell || ghost); ps.edges.material.opacity = ghost ? 0.22 : shell ? 0.5 : 0.28;
    ps.mesh.position.copy(ps.base).addScaledVector(ps.dir, explode);
  });
  markers.forEach(mk => { mk.position.copy(mk.userData.part.mesh.position).add(mk.userData.local); mk.visible = mk.userData.part.mesh.visible && (clip.constant > 1e5 || clip.distanceToPoint(mk.position) >= 0); });
  box0.querySelectorAll('.row').forEach(r => r.classList.toggle('sel', !!selected && r.dataset.id === selected.p.id));
}

const tree = $('tree'), rowsById = {}, sysOpen = {}, sysCb = {};
SPEC.systems.forEach(s => {
  const list = parts.filter(ps => ps.p.system === s.id);
  const head = el('div','sys');
  const cb = el('input'); cb.type = 'checkbox'; cb.checked = false; cb.setAttribute('aria-label','Seleccionar todas las partes de '+s.name);
  cb.onchange = () => { const on = cb.checked; list.forEach(ps => setSel(ps, on)); };
  const dot = el('span','dot'); dot.style.background = s.color || '#8a8f98';
  head.append(cb, dot, el('span','',s.name), el('span','cnt',String(list.length)));
  tree.appendChild(head);
  const grp = []; let isOpen = false; const chev = el('span','chev','▸'); head.prepend(chev); head.style.cursor = 'pointer';
  const setOpen = o => { isOpen = o; chev.textContent = o ? '▾' : '▸'; grp.forEach(r => r.style.display = o ? '' : 'none'); };
  head.onclick = e => { if (e.target !== cb) setOpen(!isOpen); }; sysOpen[s.id] = setOpen; sysCb[s.id] = cb;
  const depth = ps => { let d=0, c=ps.p.parent; while (c && byId[c] && d<8){ d++; c = byId[c].p.parent; } return d; };
  const ordered = [];
  const add = (pid, seen) => list.filter(ps => (ps.p.parent||null) === pid).forEach(ps => { if (seen.has(ps)) return; seen.add(ps); ordered.push(ps); add(ps.p.id, seen); });
  const seen = new Set();
  list.filter(ps => !ps.p.parent || !byId[ps.p.parent] || byId[ps.p.parent].p.system !== s.id).forEach(ps => { if (!seen.has(ps)){ seen.add(ps); ordered.push(ps); add(ps.p.id, seen); } });
  ordered.forEach(ps => {
    const row = el('div','row'); row.dataset.id = ps.p.id; row.style.paddingLeft = (12 + depth(ps)*12) + 'px';
    const c = el('input'); c.type = 'checkbox'; c.checked = false; c.setAttribute('aria-label','Agregar a la lista de repuestos: '+ps.p.name);
    c.onclick = e => e.stopPropagation();
    c.onchange = () => setSel(ps, c.checked);
    row.append(c, el('span','',ps.p.name));
    row.title = ps.p.id; ps.cb = c; ps.rowEl = row;
    row.onclick = () => select(ps);
    tree.appendChild(row); rowsById[ps.p.id] = row; grp.push(row); row.style.display = 'none';
  });
});

{ const _s = select; select = function(ps){ if (ps && sysOpen[ps.p.system]) sysOpen[ps.p.system](true); return _s.apply(this, arguments); }; }

const SEL = new Map();
function sysState(sid){ const l = parts.filter(p => p.p.system === sid), n = l.filter(p => SEL.has(p.p.id)).length, cb = sysCb[sid]; if (cb){ cb.checked = n > 0 && n === l.length; cb.indeterminate = n > 0 && n < l.length; } }
function setSel(ps, on){ if (on){ if (!SEL.has(ps.p.id)) SEL.set(ps.p.id, 1); } else SEL.delete(ps.p.id);
  if (ps.cb) ps.cb.checked = on; if (ps.rowEl) ps.rowEl.classList.toggle('mk', on); sysState(ps.p.system); renderSpares(); }
const spareRows = () => parts.filter(ps => SEL.has(ps.p.id)).map(ps => ({ps, qty: SEL.get(ps.p.id)}));
const csvCell = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
function exportSpares(){
  const sysName = id => (SPEC.systems.find(x => x.id === id) || {}).name || id;
  const lines = [['N°','Código de parte (ID del gemelo)','Parte solicitada','Sistema','Pertenece a','Material','Masa (kg)','Tamaño (mm)','Cantidad','Observación'].map(csvCell).join(';')];
  spareRows().forEach((r, i) => { const p = r.ps.p, pr = p.properties || {}, m = (p.twin || {}).maintenance || {};
    lines.push([i+1, p.id, p.name, sysName(p.system), (p.parent && byId[p.parent]) ? byId[p.parent].p.name : p.name, (p.material || {}).name || '', pr.mass_kg !== undefined ? pr.mass_kg : '', [r.ps.size.x, r.ps.size.y, r.ps.size.z].map(fmtMm).join(' × '), r.qty, ''].map(csvCell).join(';')); });
  download(new Blob(['\ufeff' + lines.join('\r\n')], {type:'text/csv;charset=utf-8'}), 'lista-repuestos-' + slug + '.csv');
}
function renderSpares(){
  const box = $('spares'); box.textContent = ''; const rows = spareRows();
  box.append(el('h2','','Lista de repuestos para mantención (' + rows.length + ')'));
  if (selected && !SEL.has(selected.p.id)){ const b = el('button','sp-btn','＋ Agregar «' + selected.p.name + '»'); b.onclick = () => setSel(selected, true); box.append(b); }
  if (!rows.length) box.append(el('div','note','Marca las casillas del árbol de partes, o selecciona una pieza en el modelo y agrégala.'));
  rows.forEach(r => {
    const d = el('div','sp'), t = el('div',''); t.append(el('div','',r.ps.p.name), el('div','sp-id',r.ps.p.id));
    const q = el('input'); q.type = 'number'; q.min = 1; q.max = 999; q.value = r.qty; q.setAttribute('aria-label','Cantidad de ' + r.ps.p.name);
    q.onchange = () => { const v = Math.max(1, Math.min(999, parseInt(q.value) || 1)); q.value = v; SEL.set(r.ps.p.id, v); };
    const x = el('button','sp-x','✕'); x.title = 'Quitar de la lista'; x.setAttribute('aria-label','Quitar ' + r.ps.p.name); x.onclick = () => setSel(r.ps, false);
    d.append(t, q, x); box.append(d);
  });
  if (rows.length){ const bar = el('div',''); const dl = el('button','sp-btn','Descargar lista (CSV)'); dl.onclick = exportSpares;
    const cl = el('button','sp-btn','Vaciar lista'); cl.onclick = () => rows.forEach(r => setSel(r.ps, false)); bar.append(dl, cl); box.append(bar); }
}
{ const _ri = renderInfo; renderInfo = function(){ _ri(); renderSpares(); }; }
function kv(box, k, v){ box.append(el('div','',k), el('div','',v)); }
function fmtMm(v){ return Math.round(v*1000); }
function renderInfo(){
  const box = $('infoBox'); box.textContent = '';
  if (!selected){
    box.append(el('h2','','Selecciona una parte'));
    box.append(el('div','note','Haz clic en el modelo o en el árbol para ver sus propiedades, sensores y estados.'));
    const all = SPEC.parts.reduce((n,p) => n + (((p.twin||{}).sensors||[]).length), 0);
    const k = el('div','kv'); kv(k,'Partes',String(SPEC.parts.length)); kv(k,'Sistemas',String(SPEC.systems.length)); kv(k,'Sensores',String(all));
    box.append(el('h2','','Resumen'), k);
    return;
  }
  const p = selected.p, pr = p.properties || {}, tw = p.twin || {};
  box.append(el('div','', p.name)); box.firstChild.style.cssText = 'font-size:16px;font-weight:500';
  box.append(el('div','note', p.id));
  const k = el('div','kv');
  kv(k,'Sistema',(sysById[p.system]||{}).name || p.system);
  if (p.parent && byId[p.parent]) kv(k,'Pertenece a',byId[p.parent].p.name);
  if ((p.material||{}).name) kv(k,'Material',p.material.name);
  if (pr.mass_kg !== undefined) kv(k,'Masa',pr.mass_kg + ' kg' + (pr.estimated ? ' (estimada)' : ''));
  kv(k,'Tamaño',[selected.size.x,selected.size.y,selected.size.z].map(fmtMm).join(' × ') + ' mm');
  if (pr.manufacturer) kv(k,'Fabricante',pr.manufacturer);
  if (pr.part_number) kv(k,'N° de parte',pr.part_number);
  box.append(k);
  if (pr.notes) box.append(el('h2','','Notas'), el('div','',pr.notes));
  if (tw.states && tw.states.length) box.append(el('h2','','Estados'), el('div','',tw.states.join(', ')));
  if (tw.maintenance){
    const m = el('div','kv');
    if (tw.maintenance.interval_h) kv(m,'Mantención','cada ' + tw.maintenance.interval_h + ' h');
    if (tw.maintenance.spare_part) kv(m,'Repuesto',tw.maintenance.spare_part);
    box.append(el('h2','','Mantenimiento'), m);
  }
  if (selected.sensors.length){
    box.append(el('h2','','Sensores (telemetría simulada)'));
    selected.sensors.forEach(s => {
      const d = el('div','sen'); d.dataset.tag = s.tag;
      const top = el('div'); top.append(el('b','',s.name || s.tag), el('span','note','  ' + s.tag));
      const val = el('div','note'); val.id = 'v-' + s.tag;
      const bar = el('div','bar'); bar.append(el('i')); bar.firstChild.id = 'b-' + s.tag;
      d.append(top, val, bar); box.append(d);
    });
    box.append(el('div','note','Valores generados por el visor. Conecta cada tag a tu telemetría real.'));
  }
}
function select(ps){
  selected = ps === selected ? null : ps;
  applyState(); renderInfo();
  if (selected && rowsById[selected.p.id]) rowsById[selected.p.id].scrollIntoView({block:'nearest'});
}
function hash(s){ let h=0; for (const c of s) h = (h*31 + c.charCodeAt(0)) % 628; return h/100; }
function simVal(s, t){
  if (s.nominal === undefined || s.min === undefined || s.max === undefined) return null;
  const span = s.max - s.min, h = hash(s.tag);
  return Math.min(s.max, Math.max(s.min, s.nominal + span*0.05*Math.sin(t*0.9+h) + span*0.015*Math.sin(t*3.1+h*2)));
}
function telemetry(t){
  if (!sensOn || !selected) return;
  selected.sensors.forEach(s => {
    const v = simVal(s, t), a = $('v-'+s.tag), b = $('b-'+s.tag);
    if (v === null || !a) return;
    a.textContent = v.toFixed(1) + ' ' + (s.unit || '') + '  (nominal ' + s.nominal + ', rango ' + s.min + ' a ' + s.max + ')';
    b.style.width = (100*(v-s.min)/(s.max-s.min)) + '%';
  });
}

const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
function pick(e){
  const r = cv.getBoundingClientRect();
  mouse.set(((e.clientX-r.left)/r.width)*2-1, -((e.clientY-r.top)/r.height)*2+1);
  ray.setFromCamera(mouse, camera);
  const targets = group.children.filter(m => m.visible);
  const hits = ray.intersectObjects(targets, false).filter(h => clip.constant > 1e5 || clip.distanceToPoint(h.point) >= 0);
  return hits.length ? byId[hits[0].object.name] : null;
}
let down = null;
cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
cv.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX-down[0], e.clientY-down[1]) > 5) return;
  if (sensOn){
    const r = cv.getBoundingClientRect();
    mouse.set(((e.clientX-r.left)/r.width)*2-1, -((e.clientY-r.top)/r.height)*2+1); ray.setFromCamera(mouse, camera);
    const mh = ray.intersectObjects(markers.filter(m => m.visible), false);
    if (mh.length){ selected = null; select(mh[0].object.userData.part); return; }
  }
  const ps = pick(e); if (ps) select(ps); else if (selected){ selected = null; applyState(); renderInfo(); }
});
const tip = $('tip');
let lastMove = 0;
cv.addEventListener('pointermove', e => {
  if (e.buttons || performance.now() - lastMove < 60) return; lastMove = performance.now();
  const ps = pick(e);
  cv.style.cursor = ps ? 'pointer' : 'grab';
  if (ps){ const r = $('stage').getBoundingClientRect(); tip.style.display = 'block'; tip.textContent = ps.p.name; tip.style.left = (e.clientX-r.left+12)+'px'; tip.style.top = (e.clientY-r.top+12)+'px'; }
  else tip.style.display = 'none';
});
cv.addEventListener('pointerleave', () => tip.style.display = 'none');

function resetView(){
  const z0 = .78 * (1 + 1.8 / size * explode); camera.position.set(center.x + size*1.15*z0, center.y + size*0.7*z0, center.z + size*1.45*z0);
  controls.target.copy(center); controls.update();
}
function resize(){
  const r = $('stage').getBoundingClientRect();
  renderer.setSize(r.width, r.height, false);
  camera.aspect = r.width / Math.max(1, r.height); camera.updateProjectionMatrix();
}
const ro = new ResizeObserver(resize); ro.observe($('stage')); resize(); resetView();

function updateClip(){
  const ax = $('axis').value, t = +$('section').value / 100;
  const n = {x:[-1,0,0], y:[0,-1,0], z:[0,0,-1]}[ax];
  clip.normal.set(...n);
  if (t >= 0.999){ clip.constant = 1e6; applyState(); return; }
  const lo = bbox.min[ax], hi = bbox.max[ax];
  clip.constant = lo + (hi - lo) * t;
  applyState();
}
$('section').oninput = updateClip; $('axis').onchange = updateClip;
$('explode').oninput = e => { const ex0 = explode; explode = e.target.value / 100 * 3; camera.position.sub(controls.target).multiplyScalar((1 + 1.8 / size * explode) / (1 + 1.8 / size * ex0)).add(controls.target); applyState(); };

function toggle(id, get, set, after){ $(id).onclick = () => { set(!get()); $(id).classList.toggle('on', get()); applyState(); if (after) after(); }; }
toggle('bXray', () => xray, v => xray = v);
toggle('bWire', () => wire, v => wire = v);
toggle('bEdges', () => edgesOn, v => edgesOn = v);
toggle('bIso', () => iso, v => iso = v);
toggle('bSens', () => sensOn, v => sensOn = v, () => { markerGroup.visible = sensOn; renderInfo(); status(sensOn ? 'Sensores visibles: telemetría simulada.' : ''); });
toggle('bSpin', () => spin, v => spin = v, () => controls.autoRotate = spin);
controls.autoRotateSpeed = 1.2;
$('bReset').onclick = resetView;

function status(t){ $('status').textContent = t; $('status').style.display = t ? 'block' : 'none'; }
async function download(blob, name){ status('Preparando ' + name); let ok = false; try { ok = await bajar(name, new Uint8Array(await blob.arrayBuffer())); } catch (e) { status(e.message); return; } status(ok ? 'Guardado: ' + name : 'No se guardó ' + name + '.'); }
const slug = (SPEC.meta.slug || 'modelo');
$('bJson').onclick = () => download(new Blob([JSON.stringify(SPEC, null, 2)], {type:'application/json'}), slug + '_spec.json');
let t0 = performance.now(), lastTel = 0;

const FL = [], lerp = (a,b,u) => a+(b-a)*u;
function poly(P,t){ const k=(P.length-1)*t, i=Math.min(P.length-2,Math.floor(k)), u=k-i; return P[i].map((v,j)=>lerp(v,P[i+1][j],u)); }
function stream(n, color, size, speed, fn){
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n*3),3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({color, size, sizeAttenuation:true, transparent:true, opacity:0.95, depthWrite:false, clippingPlanes:clipArr}));
  pts.frustumCulled = false; pts.visible = false; group.add(pts);
  FL.push({pts, speed, fn, seed:Array.from({length:n},(_,i)=>({o:i/n, a:azar()*6.2832, r:azar(), j:azar()-0.5}))});
}
const LEG = FLOWS(stream, poly, lerp);
const leg = document.createElement('div');
leg.style.cssText = 'position:absolute;left:12px;bottom:12px;padding:10px 12px;border:1px solid var(--border);border-radius:8px;background:var(--panel);font-size:12px;line-height:1.7;display:none;pointer-events:none';
setH(leg, LEG
  .map(([c,t]) => '<div><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:'+c+';margin-right:7px"></span>'+t+'</div>').join('') + '<div style="opacity:.65;margin-top:4px">Flujo esquemático simulado (supuesto)</div>');
$('stage').appendChild(leg);
parts.forEach(ps => { ps.mat.envMapIntensity = 0.3; });
const isoHint = document.createElement('div'); isoHint.style.cssText = 'position:absolute;left:50%;top:12px;transform:translateX(-50%);padding:8px 14px;border:1px solid var(--border);border-radius:8px;background:var(--panel);font-size:12px;display:none;pointer-events:none;z-index:5'; isoHint.textContent = 'Aislar: selecciona una pieza en el modelo o en el árbol'; $('stage').appendChild(isoHint);
function setDay(day){ dark = !day; box0.classList.toggle('day', day); parts.forEach(ps => ps.edges.material.color.setHex(dark ? 0xffffff : 0x1a2236)); mkGrid(); }
function flowTick(){ isoHint.style.display = (iso && !selected) ? 'block' : 'none';
  leg.style.display = xray ? 'block' : 'none';
  const T = performance.now()/1000;
  FL.forEach(f => { f.pts.visible = xray; if (!xray) return; const pos = f.pts.geometry.attributes.position;
    f.seed.forEach((s,i) => { const p = f.fn(s, (T*f.speed + s.o) % 1); pos.setXYZ(i, p[0], p[1], p[2]); }); pos.needsUpdate = true; });
}
const loop = () => {
  if (!vivo || !activo) return;
  cuadro = requestAnimationFrame(loop); flowTick();
  const t = (performance.now() - t0) / 1000;
  controls.update();
  if (sensOn){ const s = 1 + 0.25*Math.sin(t*4); markers.forEach(m => m.scale.setScalar(s)); if (t - lastTel > 0.4){ lastTel = t; telemetry(t); } }
  renderer.render(scene, camera);
};
loop();
applyState(); renderInfo();

box0.classList.toggle('day', !dark);
return {
  activar(v) { const antes = activo; activo = v; if (v && !antes) loop(); },
  tema(l) { if (dark === l) setDay(l); },
  destroy() { vivo = false; cancelAnimationFrame(cuadro); ro.disconnect(); controls.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
};
}
