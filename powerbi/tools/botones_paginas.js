// Botones de salto en las dos paginas protegidas (Base Instalada y Bodegas). Idempotente; build.js lo llama antes de patch27_seguimiento.js.
// Solo agrega visuales nuevos y sus interacciones; no modifica los existentes.
const fs = require('fs');
const PG = __dirname + '/../FLS-Flotacion.Report/definition/pages/';
const P1 = '341cf7f7d564616a8fc2', P2 = '2996dd1df0a09850594e', SIM = 'a1b2c3d4e5f60718293a';
const FICHA = '9c1d0e2f4a6b8c0d1e24', INV = '9c1d0e2f4a6b8c0d1e23', SLEQ = '9c1d0e2f4a6b8c0d1e2d', RX2 = '7f7f7f7f7f7f7f7f7f01';
const ID = { simP1: '9c1d0e2f4a6b8c0d1e30', eqSku: '9c1d0e2f4a6b8c0d1e31', simP2: '9c1d0e2f4a6b8c0d1e32' };
module.exports = (btn, customV) => {
  const read = f => JSON.parse(fs.readFileSync(f, 'utf8')), save = (f, j) => fs.writeFileSync(f, JSON.stringify(j, null, 2));
  const put = (p, v, name, hidden) => { v.name = name; if (hidden) v.isHidden = true; else delete v.isHidden; fs.mkdirSync(PG + p + '/visuals/' + name, { recursive: true }); save(PG + p + '/visuals/' + name + '/visual.json', v); };
  const zero = v => { const l = x => ({ expr: { Literal: { Value: x } } }); v.visual.visualContainerObjects.padding = [{ properties: { top: l('0D'), bottom: l('0D'), left: l('0D'), right: l('0D') } }]; v.visual.visualContainerObjects.visualHeader = [{ properties: { show: l('false') } }]; return v; };
  // titulo y estado: el margen del tema les cortaba el texto (mismos margenes que en las demas hojas)
  for (const p of [P1, P2]) for (const n of fs.readdirSync(PG + p + '/visuals')) {
    const f = PG + p + '/visuals/' + n + '/visual.json', j = read(f), q = JSON.stringify(j), t = q.includes('_Medidas.HTML Título Flota') ? [8, 0] : q.includes('_Medidas.HTML Estado Sistema') ? [4, 4] : null;
    if (!t) continue;
    const l = x => ({ expr: { Literal: { Value: x + 'D' } } });
    j.visual.visualContainerObjects = { ...j.visual.visualContainerObjects, padding: [{ properties: { top: l(t[0]), bottom: l(t[1]), left: l(16), right: l(16) } }] };
    if (t[0] === 8) { j.position.y = 4; j.position.height = 76; }
    save(f, j);
  }
  // Base Instalada: en la barra de la tabla (el visual deja el hueco)
  put(P1, btn('Simular en Predict+', 1640, 273, 230, 34, 28000, { size: 9, radius: 10, bold: true, page: SIM, textMeasure: 'Btn Simular Texto', key: 'go' }), ID.simP1);
  // Bodegas: lista de equipos del repuesto (se puede elegir) y boton de la ficha. Se ven u ocultan junto con la ficha
  const oc = !!read(PG + P2 + '/visuals/' + FICHA + '/visual.json').isHidden;
  put(P2, zero(customV('eqsku', 1305, 868, 570, 312, 26000, { tag: ['Flota', 'Tag'], faena: ['Flota', 'Faena'], tr: ['Flota', 'TRPct'], sku: ['DimRepuesto', 'SKU'], tema: ['_Medidas', 'Tema Texto', 'M'] })), ID.eqSku, oc);
  put(P2, btn('Simular en Predict+', 1305, 1188, 570, 46, 27000, { size: 10, radius: 12, bold: true, page: SIM, textMeasure: 'Btn Simular SKU Texto', key: 'go' }), ID.simP2, oc);
  // la etiqueta de seguimiento de Bodegas solo debe recoger lo que se elige en la lista de equipos
  const f = PG + P2 + '/page.json', j = read(f), mine = Object.values(ID);
  const vi = (j.visualInteractions || []).filter(e => !mine.includes(e.source) && !mine.includes(e.target) && e.target !== RX2);
  for (const n of fs.readdirSync(PG + P2 + '/visuals')) if (n !== RX2 && n !== ID.eqSku) vi.push({ source: n, target: RX2, type: 'NoFilter' });
  vi.push({ source: SLEQ, target: ID.eqSku, type: 'NoFilter' }, { source: SLEQ, target: ID.simP2, type: 'NoFilter' });
  j.visualInteractions = vi; save(f, j);
};
module.exports.ID = ID;
