// Parche 27 (idempotente): seguimiento de un equipo desde Base Instalada hacia Bodegas y Simulador.
// Toca lo minimo en las paginas protegidas: p1 gana un emisor transparente detras de la tabla; p2 gana la etiqueta receptora.
// Se puede volver a ejecutar si Desktop guarda y pisa los archivos. Ejecutar DESPUES de build.js.
const fs = require('fs');
const R = (require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/');
const PG = R + 'FLS-Flotacion.Report/definition/pages/';
const P1 = '341cf7f7d564616a8fc2', P2 = '2996dd1df0a09850594e', SIM = 'a1b2c3d4e5f60718293a', PRO = 'a1b2c3d4e5f60718293d', GEM = 'a1b2c3d4e5f60718293b';
const GUID = 'flotaInteractiva96CF46AD9F2A491C8DF074BEE36EFC3A', TABLA = '6b2d0a4c8e1f3a5b7c92';
const lit = v => ({ expr: { Literal: { Value: v } } });
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const save = (f, j) => fs.writeFileSync(f, JSON.stringify(j, null, 2));

const visual = (name, modo, x, y, w, h, z) => ({
  $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/visualContainer/2.15.0/schema.json',
  name, position: { x, y, z, height: h, width: w, tabOrder: z },
  visual: {
    visualType: GUID,
    // UN solo campo: con dos o mas (las medidas cuentan) Power BI desactiva la sincronizacion
    query: { queryState: { tag: { projections: [{ field: { Column: { Expression: { SourceRef: { Entity: 'Flota' } }, Property: 'Tag' } }, queryRef: 'Flota.Tag', nativeQueryRef: 'Tag' }] } } },
    objects: { vista: [{ properties: { modo: lit(`'${modo}'`) } }] },
    visualContainerObjects: {
      background: [{ properties: { show: lit('false') } }], border: [{ properties: { show: lit('false') } }], title: [{ properties: { show: lit('false') } }], visualHeader: [{ properties: { show: lit('false') } }],
      // el tema pone 14+16 px de margen vertical: sin esto un visual bajo queda sin espacio para dibujar
      padding: [{ properties: { top: lit('0D'), bottom: lit('0D'), left: lit('0D'), right: lit('0D') } }],
    },
    syncGroup: { groupName: 'Equipo', fieldChanges: true, filterChanges: true },
    drillFilterOtherVisuals: true,
  },
});
const put = (page, v) => {
  const d = PG + page + '/visuals/';
  // quita receptores de pruebas anteriores
  for (const n of fs.readdirSync(d)) {
    const f = d + n + '/visual.json';
    if (!/^7f7f7f7f7f7f7f7f7f/.test(n) && n !== v.name && fs.existsSync(f) && /'sync(rx|tx|rt|cl)'/.test(fs.readFileSync(f, 'utf8'))) fs.rmSync(d + n, { recursive: true });
  }
  fs.mkdirSync(d + v.name, { recursive: true });
  save(d + v.name + '/visual.json', v);
};
const TX = '7f7f7f7f7f7f7f7f7f00';
put(P1, visual(TX, 'synctx', 600, 300, 100, 60, 500));
put(P2, visual('7f7f7f7f7f7f7f7f7f01', 'syncrt', 700, 14, 460, 48, 17500));
put(SIM, visual('7f7f7f7f7f7f7f7f7f02', 'syncrx', 700, 14, 460, 48, 62));
// Pronostico: ademas de mostrar, publica el equipo elegido en su lista
put(PRO, visual('7f7f7f7f7f7f7f7f7f03', 'syncrt', 700, 14, 460, 48, 62));
put(GEM, visual('7f7f7f7f7f7f7f7f7f04', 'syncrx', 700, 14, 460, 48, 62));
put('a1b2c3d4e5f60718293e', visual('7f7f7f7f7f7f7f7f7f09', 'syncrx', 700, 14, 460, 48, 62));
// Agenda (por la relacion Agenda->Flota) y Sensores (por la medida 'Tema Sen Equipo')
put('899193a2f9252c499e35', visual('7f7f7f7f7f7f7f7f7f05', 'syncrt', 700, 14, 460, 48, 62));
put('a1b2c3d4e5f60718293c', visual('7f7f7f7f7f7f7f7f7f06', 'syncrt', 700, 14, 460, 48, 62));
// Base Instalada: etiqueta y limpiador (suelta la fila de la tabla cuando el seguimiento se quita; ver patchvisual16.js). El limpiador no va en el grupo.
const RX1 = '7f7f7f7f7f7f7f7f7f07', CL = '7f7f7f7f7f7f7f7f7f08';
put(P1, visual(RX1, 'syncrx', 700, 14, 460, 48, 17500));
{ const v = visual(CL, 'synccl', 600, 300, 100, 60, 499); delete v.visual.syncGroup; put(P1, v); }

// la tabla (14 campos) no puede sincronizar: fuera del grupo
{ const f = PG + P1 + '/visuals/' + TABLA + '/visual.json', j = read(f); delete j.visual.syncGroup; save(f, j); }

// el emisor solo publica hacia las otras hojas: no filtra nada en la suya
{
  const f = PG + P1 + '/page.json', j = read(f);
  const mine = [TX, RX1, CL], all = fs.readdirSync(PG + P1 + '/visuals');
  const vi = (j.visualInteractions || []).filter(e => !mine.includes(e.source) && e.target !== CL && e.target !== RX1);
  const no = (source, target) => { if (source !== target) vi.push({ source, target, type: 'NoFilter' }); };
  for (const n of all) {
    if (n !== CL) no(TX, n);            // el emisor solo llega al limpiador
    no(RX1, n);
    if (n !== TABLA) no(CL, n);         // el limpiador solo llega a la tabla
    if (!mine.includes(n)) { no(n, CL); no(n, RX1); }
  }
  j.visualInteractions = vi; save(f, j);
}

// el tag del equipo debe llegar a su repuesto (y de ahi a Bodega y Transito)
{
  const f = R + 'FLS-Flotacion.SemanticModel/definition/relationships.tmdl'; let s = fs.readFileSync(f, 'utf8');
  if (!/relationship Flota_Repuesto_Key_DimRepuesto_Repuesto_Key\r?\n\tcrossFilteringBehavior/.test(s))
    s = s.replace(/(relationship Flota_Repuesto_Key_DimRepuesto_Repuesto_Key)(\r?\n)/, '$1$2\tcrossFilteringBehavior: bothDirections$2');
  fs.writeFileSync(f, s);
}
// la Agenda sigue al equipo
{
  const f = R + 'FLS-Flotacion.SemanticModel/definition/relationships.tmdl'; let s = fs.readFileSync(f, 'utf8');
  if (!/fromColumn: Agenda\.Tag/.test(s)) fs.writeFileSync(f, s.replace(/\s*$/, '') + '\n\nrelationship Agenda_Tag_Flota_Tag\n\tfromColumn: Agenda.Tag\n\ttoColumn: Flota.Tag\n\n');
}
console.log('ok');
