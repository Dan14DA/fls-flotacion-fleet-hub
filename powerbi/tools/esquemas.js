// Esquemas de equipos y arte de la caratula como SVG autonomo.
// - Clases eq-* se convierten a estilos en linea.
// - Clases an-* se conservan (animacion via ANIM_CSS) y llevan un respaldo estatico en linea.
const fs = require('fs');

const EQ = {
  'eq-s': 'fill:none;stroke:#00D8F6;stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round',
  'eq-f': 'fill:#12325c;stroke:#00D8F6;stroke-width:1.6;stroke-linejoin:round',
  'eq-f2': 'fill:#1b4a85;stroke:#00D8F6;stroke-width:1.6;stroke-linejoin:round',
  'eq-y': 'fill:#FFB703;stroke:#00D8F6;stroke-width:1.4;stroke-linejoin:round',
};
const AN_INLINE = {
  'an-flow': 'stroke:#00D8F6;fill:none;stroke-width:2;stroke-linecap:round;stroke-dasharray:5 5',
  'an-rise': 'fill:none;stroke:#7DEBFF;stroke-width:1.2',
};
const CV = { '--cv-sky1': '#050b1a', '--cv-sky2': '#16407a', '--cv-m2': '#12305a', '--cv-m1': '#0c2142', '--cv-ground': '#081426', '--cv-bld': '#1d3e91', '--cv-bld2': '#26509f', '--cv-cell': '#1d5fa8', '--cv-froth': '#e9fbff', '--cv-motor': '#2e3a4a', '--cv-steel': '#7c8794', '--cv-smoke': '#9fb3c8', '--cv-sun': '#f4e9c4', '--cv-star': '.85', '--eq-line': '#00D8F6', '--eq-bub': '#7DEBFF', '--eq-flow': '#00D8F6' };

const CV_LIGHT = { ...CV, '--cv-sky1': '#9fd0f5', '--cv-sky2': '#eaf5ff', '--cv-m2': '#8fb0d1', '--cv-m1': '#6f93b8', '--cv-ground': '#44566d', '--cv-bld': '#2a5ba8', '--cv-bld2': '#3b70c2', '--cv-cell': '#2f74c0', '--cv-smoke': '#ffffff', '--cv-sun': '#fff3b0', '--cv-star': '0', '--eq-line': '#003366', '--eq-bub': '#0e7490', '--eq-flow': '#0e7490' };

const ANIM_CSS = '<style>@keyframes an-rise{0%{transform:translateY(0);opacity:0}15%{opacity:.95}100%{transform:translateY(var(--rise,-40px));opacity:0}}@keyframes an-dash{to{stroke-dashoffset:-20}}@keyframes an-sweep{0%,100%{transform:scaleX(1)}50%{transform:scaleX(-1)}}@keyframes an-spin{to{transform:rotate(360deg)}}@keyframes an-pulse{0%,100%{opacity:1}50%{opacity:.4}}@keyframes an-vib{0%,100%{transform:translateX(-.6px)}50%{transform:translateX(.6px)}}.an-rise{animation:an-rise 2.4s ease-in infinite}.an-flow{animation:an-dash .7s linear infinite}.an-sweep,.an-spin,.an-pulse,.an-vib{transform-box:fill-box;transform-origin:center}.an-sweep{animation:an-sweep 1.8s ease-in-out infinite}.an-spin{animation:an-spin 1s linear infinite}.an-pulse{animation:an-pulse 1.4s ease-in-out infinite}.an-vib{animation:an-vib .12s linear infinite}</style>';

function process(svg, cv = CV) {
  svg = svg.replace(/var\((--[a-z0-9-]+)\)/g, (m, v) => cv[v] || m);
  svg = svg.replace(/<([a-zA-Z][a-zA-Z0-9]*)((?:\s+[^<>]*?)?)(\/?)>/g, (m, tag, attrs, selfClose) => {
    if (!/\b(class|style)=/.test(attrs)) return m;
    let cls = '', sty = '';
    attrs = attrs.replace(/\sclass="([^"]*)"/, (mm, c) => { cls = c; return ''; });
    attrs = attrs.replace(/\sstyle="([^"]*)"/, (mm, c) => { sty = c; return ''; });
    const toks = cls.split(/\s+/).filter(Boolean);
    const styles = [];
    const keep = [];
    for (const t of toks) {
      if (EQ[t]) styles.push(EQ[t]);
      else if (t.startsWith('an-')) { keep.push(t); if (AN_INLINE[t]) styles.push(AN_INLINE[t]); }
      // otras clases (por ejemplo las de Tailwind) se descartan
    }
    if (sty) styles.push(sty);
    const outCls = keep.length ? ` class="${keep.join(' ')}"` : '';
    const outSty = styles.length ? ` style="${styles.join(';')}"` : '';
    return `<${tag}${attrs}${outCls}${outSty}${selfClose}>`;
  });
  return svg.replace(/\s+/g, ' ').replace(/"/g, "'");
}

function genEsquemas(htmlPath) {
  const L = fs.readFileSync(htmlPath, 'utf8').split('\n');
  const a = L.findIndex(l => l.includes('const EQ_SHADOW'));
  let b = a; while (!L[b].includes('function equipmentSVG')) b++;
  const { EQ_SVG, EQ_SHADOW } = new Function(L.slice(a, b).join('\n') + '\nreturn { EQ_SVG, EQ_SHADOW };')();
  const out = {};
  for (const k of Object.keys(EQ_SVG)) {
    out[k] = `<svg viewBox="0 0 400 260" style="width:100%;height:100%" xmlns="http://www.w3.org/2000/svg">${EQ_SHADOW}${EQ_SVG[k]()}</svg>`;
    out[k] = process(out[k]);
  }
  return out;
}

function genCover(htmlPath, light = false) {
  const L = fs.readFileSync(htmlPath, 'utf8').split('\n');
  const s = L.findIndex(l => l.includes('<svg id="cover-art"'));
  const e = L.findIndex((l, i) => i > s && l.includes('</svg>'));
  let art = L.slice(s, e + 1).join('\n');
  art = art.replace(/<svg id="cover-art"[^>]*>/, '<svg viewBox="0 0 1200 520" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" style="position:absolute;left:0;bottom:0;width:100%;height:60%">');
  return process(art, light ? CV_LIGHT : CV);
}

// fotos de los equipos incrustadas en el HTML original (webp base64)
function genFotos(htmlPath) {
  const L = fs.readFileSync(htmlPath, 'utf8').split('\n');
  const l = L.find(x => x.includes('const FLS_PHOTOS'));
  return eval('(' + l.slice(l.indexOf('=') + 1).replace(/;\s*$/, '') + ')');
}

module.exports = genEsquemas;
module.exports.genFotos = genFotos;
module.exports.genCover = genCover;
module.exports.ANIM_CSS = ANIM_CSS;
