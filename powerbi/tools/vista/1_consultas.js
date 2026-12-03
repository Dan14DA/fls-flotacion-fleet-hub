// Vista previa de las hojas, paso 1: arma las consultas DAX de cada visual (tema oscuro y claro). Ver LEEME.md de esta carpeta.
const fs = require('fs'), R = __dirname + '/../../', PG = R + 'FLS-Flotacion.Report/definition/pages/';
const out = { pages: [], queries: [] }, medidas = new Set();
const tmdl = fs.readFileSync(R + 'FLS-Flotacion.SemanticModel/definition/tables/_Medidas.tmdl', 'utf8').replace(/\r/g, '');
// las medidas se toman del archivo (no de Desktop): asi se revisa antes de instalar
const defs = [...tmdl.matchAll(/\n\tmeasure ('([^']+)'|[\w]+) =(?: ```\n([\s\S]*?)\n\t\t\t```| ([^\n]+)|\n((?:\t\t\t[^\n]*\n?)+))/g)].map(m => [m[2] || m[1], (m[3] || m[4] || m[5]).trim()]);
const DEF = 'DEFINE\n' + defs.map(([n, x]) => `MEASURE _Medidas[${n}] = ${x}`).join('\n') + '\n';
const lit = o => o && o.expr && o.expr.Literal ? o.expr.Literal.Value.replace(/^'|'$/g, '').replace(/[DL]$/, '') : undefined;
const val = o => { if (!o) return undefined; const e = o.solid ? o.solid.color : o; if (e.expr && e.expr.Measure) { medidas.add(e.expr.Measure.Property); return { m: e.expr.Measure.Property }; } return lit(e); };
for (const p of JSON.parse(fs.readFileSync(PG + 'pages.json')).pageOrder) {
  const j = JSON.parse(fs.readFileSync(PG + p + '/page.json')), P = { id: p, name: j.displayName, w: j.width, h: j.height, v: [] };
  const bg = j.objects && j.objects.background && j.objects.background[0].properties; P.bg = bg ? lit(bg.color && bg.color.solid.color) : '';
  for (const d of fs.readdirSync(PG + p + '/visuals')) {
    const v = JSON.parse(fs.readFileSync(PG + p + '/visuals/' + d + '/visual.json')); if (!v.visual) continue;
    const q = v.position, t = v.visual.visualType, o = v.visual.objects || {}, vc = v.visual.visualContainerObjects || {}, x = { id: d, x: q.x, y: q.y, w: q.width, h: q.height, z: q.z, t, oculto: !!v.isHidden };
    const pad = vc.padding && vc.padding[0].properties; x.pad = pad ? ['top', 'right', 'bottom', 'left'].map(k => lit(pad[k])) : null;
    if (t === 'actionButton') {
      const g = (a, k) => { for (const e of o[a] || []) if (e.selector && e.selector.id === 'default' && e.properties[k]) return val(e.properties[k]); for (const e of o[a] || []) if (!e.selector && e.properties[k]) return val(e.properties[k]); };
      Object.assign(x, { text: g('text', 'text'), size: g('text', 'fontSize'), color: g('text', 'fontColor'), fill: g('fill', 'fillColor'), line: g('outline', 'lineColor'), rad: g('shape', 'roundEdge') });
    } else if (v.visual.query) {
      const pr = []; for (const [rol, s] of Object.entries(v.visual.query.queryState)) for (const c of s.projections) { const f = c.field.Column || c.field.Measure; pr.push({ rol, tipo: c.field.Measure ? 'M' : 'C', t: f.Expression.SourceRef.Entity, c: f.Property }); }
      x.modo = o.vista ? lit(o.vista[0].properties.modo) : ''; x.roles = pr.map(a => a.rol);
      for (const tema of ['☾', '☀']) {
        const cols = pr.filter(a => a.tipo === 'C'), med = pr.filter(a => a.tipo === 'M'), k = out.queries.length;
        const filt = `TREATAS({"${tema}"}, Tema[Modo])`;
        out.queries.push({ k, q: DEF + (cols.length ? `EVALUATE SUMMARIZECOLUMNS(${[...cols.map(a => `'${a.t}'[${a.c}]`), filt, ...med.map((a, i) => `"m${i}", [${a.c}]`)].join(', ')})` : `EVALUATE CALCULATETABLE(ROW(${med.map((a, i) => `"m${i}", [${a.c}]`).join(', ')}), ${filt})`) });
        x[tema === '☾' ? 'qo' : 'qc'] = k;
      }
      x.orden = [...pr.filter(a => a.tipo === 'C'), ...pr.filter(a => a.tipo === 'M')].map(a => a.rol);
    }
    P.v.push(x);
  }
  P.v.sort((a, b) => a.z - b.z); out.pages.push(P);
}
out.bm = {}; const BD = R + 'FLS-Flotacion.Report/definition/bookmarks/';
for (const f of fs.readdirSync(BD)) if (f.endsWith('.bookmark.json')) { const j = JSON.parse(fs.readFileSync(BD + f)), m = {}; for (const s of Object.values(j.explorationState.sections || {})) for (const [k, v] of Object.entries(s.visualContainers || {})) m[k] = !!(v.singleVisual && v.singleVisual.display); out.bm[f.slice(18, 20)] = m; }
const M = [...medidas]; out.medidas = M;
for (const [n, tema] of [['mo', '☾'], ['mc', '☀']]) { out[n] = out.queries.length; out.queries.push({ k: out[n], q: DEF + `EVALUATE CALCULATETABLE(ROW(${M.map((m, i) => `"m${i}", [${m}]`).join(', ')}), TREATAS({"${tema}"}, Tema[Modo]))` }); }
fs.mkdirSync(__dirname + '/datos', { recursive: true });
fs.writeFileSync(__dirname + '/datos/consultas.json', JSON.stringify(out.queries)); delete out.queries;
fs.writeFileSync(__dirname + '/datos/paginas.json', JSON.stringify(out));
console.log('medidas', defs.length, 'paginas', out.pages.map(p => p.name + ':' + p.v.length).join(' '));
