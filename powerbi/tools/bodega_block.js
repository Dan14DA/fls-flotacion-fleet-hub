// ================= PAGINA 2 · BODEGAS Y REPUESTOS (2 vistas: inventario / flujo) =================
['HTML KPIs Bodega', 'HTML Inventario', 'HTML Flujo Tránsito', 'HTML Ficha SKU', 'HTML KPIs Flujo'].forEach(dropMeasure);

const ICO2 = {
  layers: svgI(`<path d='M12 3l9 5-9 5-9-5z' fill='${C}'/><path d='M3 12l9 5 9-5M3 16l9 5 9-5' fill='none' stroke='${C}' stroke-width='2' stroke-linejoin='round'/>`),
  house: svgI(`<path d='M3 11l9-8 9 8v10h-6v-6H9v6H3z' fill='${OK}'/>`),
  wh: svgI(`<path d='M2 9l10-6 10 6v12H2z' fill='${W}'/><rect x='6' y='12' width='12' height='2' fill='${BG}'/><rect x='6' y='16' width='12' height='2' fill='${BG}'/>`),
  fab: svgI(`<path d='M2.5 21.5V10.5l5.5 3.5v-3.5l5.5 3.5v-3.5l5.5 3.5V5h3v16.5z' fill='${BAD}'/>`),
  truck: svgI(`<path d='M2 6h12v9H2zM14 9h4l3 3v3h-7z' fill='${C}'/><circle cx='7' cy='17.5' r='2' fill='${C}'/><circle cx='17' cy='17.5' r='2' fill='${C}'/>`),
};
const card3 = (label, valExpr, sub, color, icon) =>
  q(`<div style='flex:1;min-width:0;background:${P};border:1px solid ${B};border-radius:14px;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;${FONT}'><div><div style='font-size:10.5px;color:${T};text-transform:uppercase;letter-spacing:.04em'>${label}</div><div style='font-size:26px;font-weight:800;color:${color};font-family:Consolas,monospace;margin-top:2px'>`) + ` & ${valExpr} & ` +
  q(`</div><div style='font-size:10px;color:${MU};margin-top:3px'>${sub}</div></div><div style='width:46px;height:46px;border-radius:12px;background:color-mix(in srgb, ${color} 14%, transparent);border:1px solid color-mix(in srgb, ${color} 40%, transparent);display:flex;align-items:center;justify-content:center'>${icon}</div></div>`);

add('HTML KPIs Bodega', kpiRow([
  card3('Total SKUs registrados', 'FORMAT(COALESCE(COUNTROWS(Bodega), 0), "#,0")', 'Catálogo FLS Chile', C, ICO2.layers),
  card3('Stock pañol local (faena)', 'FORMAT(COUNTROWS(FILTER(Bodega, Bodega[StockPanol] > 0)) + 0, "#,0")', 'Lead Time Promedio: 5-7d', OK, ICO2.house),
  card3('Stock CD FLS Santiago', 'FORMAT(COUNTROWS(FILTER(Bodega, Bodega[StockSantiago] > 0)) + 0, "#,0")', 'Lead Time Promedio: 10-15d', W, ICO2.wh),
  card3('Bajo pedido (fábrica FLS)', 'FORMAT(COUNTROWS(FILTER(Bodega, Bodega[StockPanol] = 0 && Bodega[StockSantiago] = 0)) + 0, "#,0")', 'Lead Time Estándar: 90-190d', BAD, ICO2.fab),
]));

add('HTML KPIs Flujo', kpiRow([
  card3('Unidades en tránsito', 'FORMAT(COALESCE([Unidades En Tránsito], 0), "#,0")', 'entre planta, CD Santiago y pañol', C, ICO2.truck),
  card3('Órdenes en tránsito', 'FORMAT(COALESCE([Órdenes En Tránsito], 0), "#,0")', '" & (COUNTROWS(FILTER(Transito, Transito[Etapa] IN {"planta", "cd"})) + 0) & " más por despachar', OK, ICO2.truck),
  card3('Órdenes atrasadas', 'FORMAT(COALESCE([Órdenes Atrasadas], 0), "#,0")', 'fecha de llegada vencida', BAD, ICO2.truck),
  card3('Sin stock en pañol y sin reposición', 'FORMAT(COALESCE([SKU Sin Cobertura], 0), "#,0")', 'repuestos con riesgo de quiebre', W, ICO2.fab),
]));

// --- inventario consolidado ---
const pill = (colorExpr, textExpr) =>
  q(`<span style='display:inline-block;padding:2px 10px;border-radius:6px;font-size:11px;font-weight:700;font-family:Consolas,monospace;border:1px solid color-mix(in srgb, `) + ` & ${colorExpr} & ` + q(` 45%, transparent);background:color-mix(in srgb, `) + ` & ${colorExpr} & ` + q(` 14%, transparent);color:`) + ` & ${colorExpr} & ` + q(`'>`) + ` & ${textExpr} & ` + q('</span>');

add('HTML Inventario', `
VAR eqSel = IF(ISFILTERED(DimEquipo[Equipo]), CONCATENATEX(VALUES(DimEquipo[Equipo]), DimEquipo[Equipo], ", "), "Todos los equipos")
VAR total = CALCULATE(COUNTROWS(Bodega), REMOVEFILTERS(DimEquipo))
VAR shown = COUNTROWS(Bodega)
VAR filas =
  CONCATENATEX(
    Bodega,
    VAR pan = Bodega[StockPanol]
    VAR san = Bodega[StockSantiago]
    VAR ltp = RELATED(DimRepuesto[LeadTimePanolDias])
    VAR lts = RELATED(DimRepuesto[LeadTimeSantiagoDias])
    VAR ltf = RELATED(DimRepuesto[LeadTimeFabricaDias])
    VAR cp = IF(pan > 0, "${OK}", "${MU}")
    VAR cs = IF(san > 0, "${W}", "${MU}")
    RETURN ${row([
      tdE('Bodega[SKU]', `color:${C};font-family:Consolas,monospace;font-weight:700`),
      tdE('RELATED(DimRepuesto[Repuesto])', 'font-weight:700'),
      tdE('RELATED(DimEquipo[Equipo])', `color:${M}`),
      tdE(pill('cp', 'IF(pan > 0, pan & " un (" & ltp & "d)", "0 un")'), 'text-align:center'),
      tdE(pill('cs', 'IF(san > 0, san & " un (" & lts & "d)", "0 un")'), 'text-align:center'),
      tdE('ltf & " Días"', 'text-align:center;font-family:Consolas,monospace'),
      tdL(`<span style='display:inline-block;padding:3px 10px;border-radius:8px;font-size:10.5px;font-weight:700;color:${C};background:color-mix(in srgb, ${C} 14%, transparent);border:1px solid color-mix(in srgb, ${C} 45%, transparent)'>↗ Simular</span>`, 'text-align:center'),
    ])},
    "", Bodega[SKU], ASC)
RETURN
${q(`<div style='${FONT}height:100vh;box-sizing:border-box;background:${P};border:1px solid ${B};border-radius:16px;color:${T};display:flex;flex-direction:column;padding:16px 18px'>` +
  `<div style='font-size:13px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;padding-bottom:12px;border-bottom:1px solid ${B}'><span style='color:${C}'>▤</span> Inventario consolidado de repuestos</div>` +
  `<div style='margin:12px 0;padding:10px 14px;border-radius:10px;border:1px solid color-mix(in srgb, ${C} 35%, transparent);background:color-mix(in srgb, ${C} 8%, transparent);font-size:12px;font-weight:700;color:${C};display:flex;justify-content:space-between;align-items:center'><span>Equipo: `)} & eqSel & ${q(` — repuestos del catálogo asociados`)} & ${q(`</span><span style='font-size:10.5px;padding:3px 10px;border-radius:8px;border:1px solid ${B2};background:${B};color:${T}'>Ver todo el catálogo</span></div>` +
  `<div style='flex:1;min-height:0;overflow:auto;border:1px solid ${B};border-radius:12px'><table style='width:100%;border-collapse:collapse;font-size:12px'><thead><tr style='position:sticky;top:0;background:${P};border-bottom:1px solid ${B}'>` +
  ['Código Part Number', 'Nombre Repuesto / Componente', 'Equipo FLS Asociado', 'Pañol Local', 'CD Santiago', 'Lead Time Fábrica', 'Acción'].map(h => `<th style='text-align:left;padding:10px;font-size:11px;font-weight:700;color:${T}'>${h}</th>`).join('') + `</tr></thead><tbody>`)} & filas &
${q(`</tbody></table></div><div style='display:flex;justify-content:space-between;padding-top:12px;font-family:Consolas,monospace;font-size:11px;color:${M}'><span>Mostrando `)} & shown & ${q(' de ')} & total & ${q(` SKUs registrados</span><span>Nodos: Pañol Faena &amp; Central FLS Santiago</span></div></div>`)}
`);

// --- ficha logistica del SKU seleccionado ---
const infoRow = (lbl, valExpr, colorExpr) => q(`<div style='display:flex;justify-content:space-between;padding:3px 0;font-family:Consolas,monospace;font-size:12px'><span style='font-weight:700'>${lbl}</span><span style='font-weight:700;color:`) + ` & ${colorExpr} & ` + q(`'>`) + ` & ${valExpr} & ` + q('</span></div>');
const block = (title) => q(`<div style='margin-bottom:10px;padding:10px 12px;border-radius:10px;border:1px solid ${B};background:${BG}'><div style='font-size:10px;font-weight:700;color:${M};text-transform:uppercase;margin-bottom:4px'>${title}</div>`);
add('HTML Ficha SKU', `
VAR sku = MIN(Bodega[SKU])
VAR pk = LOOKUPVALUE(DimRepuesto[Repuesto_Key], DimRepuesto[SKU], sku)
VAR nom = LOOKUPVALUE(DimRepuesto[Repuesto], DimRepuesto[SKU], sku)
VAR eqk = LOOKUPVALUE(DimRepuesto[Equipo_Key], DimRepuesto[SKU], sku)
VAR eq = LOOKUPVALUE(DimEquipo[Equipo], DimEquipo[Equipo_Key], eqk)
VAR pan = LOOKUPVALUE(Bodega[StockPanol], Bodega[SKU], sku)
VAR san = LOOKUPVALUE(Bodega[StockSantiago], Bodega[SKU], sku)
VAR ltp = LOOKUPVALUE(DimRepuesto[LeadTimePanolDias], DimRepuesto[SKU], sku)
VAR lts = LOOKUPVALUE(DimRepuesto[LeadTimeSantiagoDias], DimRepuesto[SKU], sku)
VAR ltf = LOOKUPVALUE(DimRepuesto[LeadTimeFabricaDias], DimRepuesto[SKU], sku)
VAR vida = LOOKUPVALUE(DimRepuesto[VidaBaseDias], DimRepuesto[SKU], sku)
VAR flota = FILTER(ALL(Flota), Flota[Repuesto_Key] = pk)
VAR nEq = COUNTROWS(flota)
VAR primero = TOPN(1, flota, Flota[TRPct], ASC)
VAR tagP = MAXX(primero, Flota[Tag])
VAR trP = MAXX(primero, Flota[TRPct])
VAR lista =
  CONCATENATEX(
    TOPN(3, flota, Flota[TRPct], ASC, Flota[EquipoId], ASC),
    VAR tr = Flota[TRPct]
    VAR tc = IF(tr < 20, "${BAD}", IF(tr < 40, "${W}", "${OK}"))
    RETURN "<div style='display:flex;justify-content:space-between;align-items:center;padding:8px 12px;margin-bottom:6px;border-radius:10px;border:1px solid ${B};background:${BG};font-size:12px'><span style='font-family:Consolas,monospace;font-weight:700;color:${C}'>" & Flota[Tag] & "</span><span style='color:${M}'>" & Flota[Faena] & "</span><span style='font-family:Consolas,monospace;font-weight:800;padding:1px 9px;border-radius:999px;border:1px solid color-mix(in srgb, " & tc & " 50%, transparent);color:" & tc & "'>TR " & tr & "%</span></div>",
    "", Flota[TRPct], ASC, Flota[EquipoId], ASC)
VAR ordenes = CALCULATE(COUNTROWS(Transito), REMOVEFILTERS(Transito), Transito[SKU] = sku, Transito[Etapa] IN {"t1", "t2"}) + 0
VAR ordTxt = IF(ordenes = 0, "Sin órdenes en tránsito para este repuesto.", ordenes & " orden(es) en tránsito para este repuesto.")
RETURN
${q(`<div style='${FONT}height:100vh;box-sizing:border-box;background:${P};border:1px solid ${B};border-radius:16px;color:${T};display:flex;flex-direction:column;padding:16px 18px;overflow:hidden'>` +
  `<div style='display:flex;justify-content:space-between;align-items:center;padding-bottom:12px;border-bottom:1px solid ${B}'><span style='font-family:Consolas,monospace;font-size:11px;letter-spacing:.12em;color:${M}'>FICHA LOGÍSTICA SKU</span><span style='font-family:Consolas,monospace;font-weight:800;font-size:12px;color:${C};padding:3px 10px;border-radius:6px;border:1px solid color-mix(in srgb, ${C} 55%, transparent);background:color-mix(in srgb, ${C} 18%, transparent)'>`)} & sku & ${q(`</span></div><div style='padding:12px 0 6px;font-size:16px;font-weight:800'>`)} & nom & ${q(`</div><div style='font-size:12px;color:${M};margin-bottom:12px'>Equipo: `)} & eq & ${q(`</div>`)} &
${block('1. Pañol local (faena minera)')} & ${infoRow('Stock Físico:', 'pan & " Unidades"', 'IF(pan > 0, "' + OK + '", "' + MU + '")')} & ${infoRow('Lead Time Despacho:', 'ltp & " Días"', '"' + T + '"')} & "</div>" &
${block('2. Centro de distribución Santiago')} & ${infoRow('Stock Físico:', 'san & " Unidades"', 'IF(san > 0, "' + W + '", "' + MU + '")')} & ${infoRow('Lead Time Transit:', 'lts & " Días"', '"' + T + '"')} & "</div>" &
${block('3. Planta de manufactura FLS')} & ${infoRow('Modalidad:', '"Bajo Pedido (MTO)"', '"' + C + '"')} & ${infoRow('Lead Time Producción:', 'ltf & " Días"', '"' + T + '"')} & "</div>" &
${q(`<div style='margin-bottom:12px;padding:10px 12px;border-radius:10px;border:1px solid color-mix(in srgb, ${C} 35%, transparent);background:color-mix(in srgb, ${C} 8%, transparent)'><div style='font-size:10px;font-weight:700;color:${C};text-transform:uppercase;margin-bottom:4px'>Vida útil nominal de catálogo:</div><div style='display:flex;justify-content:space-between;font-family:Consolas,monospace;font-size:12px;font-weight:700'><span>Duración Base Teórica:</span><span>`)} & vida & ${q(` Días</span></div></div>`)} &
${q(`<div style='display:flex;justify-content:space-between;font-family:Consolas,monospace;font-size:10px;letter-spacing:.1em;color:${M};margin:4px 0 8px'><span>EQUIPOS CON ESTE REPUESTO</span><span>`)} & nEq & ${q(` equipos</span></div><div style='flex:1;min-height:0;overflow:hidden'>`)} & lista & ${q(`<div style='font-size:11px;color:${M};margin-top:6px'>`)} & ordTxt & ${q(`</div></div>`)} &
${q(`<div style='margin-top:10px;text-align:center;padding:12px;border-radius:10px;background:#0f3d7a;border:1px solid #2563eb;color:#e2e8f0;font-size:12px;font-weight:800;letter-spacing:.03em'>↗ SIMULAR EN PREDICT+ · `)} & tagP & " (TR " & trP & "%)" & ${q(`</div></div>`)}
`);

// --- flujo de abastecimiento (5 columnas) ---
const colHead = (title, color, sub, cntExpr) =>
  q(`<div style='flex:1;min-width:0;display:flex;flex-direction:column;background:${P};border:1px solid ${B};border-radius:14px;padding:12px'><div style='display:flex;justify-content:space-between;align-items:center'><span style='font-size:13px;font-weight:800;color:${color}'>${title}</span><span style='font-family:Consolas,monospace;font-size:11px;padding:1px 9px;border-radius:999px;background:${B};color:${T}'>`) + ` & ${cntExpr} & ` + q(`</span></div><div style='font-size:10.5px;color:${M};margin:2px 0 10px'>${sub}</div><div style='flex:1;min-height:0;overflow-y:auto'>`);
const orderCards = (st, btnTxt, preTxt, total) => `CONCATENATEX(
    FILTER(Transito, Transito[Etapa] = "${st}"),
    VAR eta = Transito[ETADias]
    VAR late = ${st === 't1' || st === 't2' ? 'eta < 0' : 'FALSE()'}
    VAR cuando = ${st === 'planta' || st === 'cd' ? `"${preTxt}" & Transito[DiasDespacho] & " d"` : `IF(eta < 0, "Atrasada " & -eta & " d", IF(eta = 0, "Llega hoy", "Llega en " & eta & " d"))`}
    VAR pct = ${st === 't1' || st === 't2' ? `MAX(4, MIN(100, ROUND((1 - MAX(0, eta) / ${total}) * 100, 0)))` : '0'}
    VAR bc = IF(late, "${BAD}", "${B}")
    RETURN "<div style='border:1px solid " & bc & ";background:${BG};border-radius:10px;padding:9px 11px;margin-bottom:9px'>" &
      "<div style='display:flex;justify-content:space-between;font-family:Consolas,monospace;font-size:11px'><span style='color:${C};font-weight:700'>" & Transito[OC] & "</span><span style='background:${B};padding:0 7px;border-radius:5px'>" & Transito[Cantidad] & " un</span></div>" &
      "<div style='font-size:12px;font-weight:700;margin-top:5px;line-height:1.3'>" & RELATED(DimRepuesto[Repuesto]) & "</div>" &
      "<div style='font-size:10.5px;color:${M};font-family:Consolas,monospace'>" & Transito[SKU] & " · " & Transito[Via] & "</div>" &
      "<div style='font-size:11.5px;font-family:Consolas,monospace;margin-top:5px;font-weight:700;color:" & IF(late, "${BAD}", "${T}") & "'>" & IF(late, "⚠ ", "") & cuando & "</div>" &
      ${st === 't1' || st === 't2' ? `"<div style='height:6px;border-radius:3px;background:${B};margin-top:7px;overflow:hidden'><div style='height:100%;width:" & pct & "%;background:" & IF(late, "${BAD}", "${C}") & "'></div></div>" &` : ''}
      "<div style='margin-top:8px;text-align:center;padding:4px;border-radius:8px;background:${B};border:1px solid ${B2};font-size:11px;font-weight:700;color:${C}'>${btnTxt}</div></div>",
    "", Transito[ETADias], ASC)`;
const stockCards = (cond, st, flujo) => `CONCATENATEX(
    FILTER(Bodega, ${cond}),
    VAR en = CALCULATE(SUM(Transito[Cantidad]), Transito[Flujo] = "${flujo}", Transito[Etapa] = "${st}") + 0
    VAR eta = CALCULATE(MIN(Transito[ETADias]), Transito[Flujo] = "${flujo}", Transito[Etapa] = "${st}")
    VAR lt = ${flujo === 'A' ? 'RELATED(DimRepuesto[LeadTimeSantiagoDias])' : 'RELATED(DimRepuesto[LeadTimePanolDias])'}
    RETURN "<div style='border:1px solid ${B};background:${BG};border-radius:10px;padding:9px 11px;margin-bottom:9px'>" &
      "<div style='display:flex;justify-content:space-between;align-items:center;font-family:Consolas,monospace;font-size:11px'><span style='color:${C};font-weight:700'>" & Bodega[SKU] & "</span><span style='font-family:Segoe UI,Arial;font-size:10.5px;font-weight:700;padding:1px 9px;border-radius:999px;border:1px solid ${BAD};color:${BAD}'>Sin stock</span></div>" &
      "<div style='font-size:12px;font-weight:700;margin-top:5px;line-height:1.3'>" & RELATED(DimRepuesto[Repuesto]) & "</div>" &
      "<div style='display:flex;justify-content:space-between;align-items:flex-end;margin-top:4px'><span style='font-family:Consolas,monospace;font-size:15px;font-weight:800'>0 un</span><span style='font-family:Consolas,monospace;font-size:10.5px;color:${M}'>lead time " & lt & " d</span></div>" &
      "<div style='height:6px;border-radius:3px;background:${B};margin-top:6px'></div>" &
      IF(en > 0, "<div style='font-family:Consolas,monospace;font-size:10.5px;margin-top:6px;color:${OK}'>+" & en & " un en camino · " & IF(eta < 0, "atrasado", IF(eta = 0, "llega hoy", "llega en " & eta & " d")) & "</div>", ""),
    "", Bodega[SKU], ASC)`;
add('HTML Flujo Tránsito', `
VAR nPlanta = COUNTROWS(FILTER(Transito, Transito[Etapa] = "planta")) + 0
VAR nT1 = COUNTROWS(FILTER(Transito, Transito[Etapa] = "t1")) + 0
VAR nCd = COUNTROWS(FILTER(Transito, Transito[Etapa] = "cd")) + 0
VAR nT2 = COUNTROWS(FILTER(Transito, Transito[Etapa] = "t2")) + 0
VAR nSinCd = COUNTROWS(FILTER(Bodega, Bodega[StockSantiago] = 0)) + 0
VAR nSinPan = COUNTROWS(FILTER(Bodega, Bodega[StockPanol] = 0)) + 0
VAR c1 = ${orderCards('planta', '🚚 Despachar', 'Despacha en ', 30)}
VAR c2 = ${orderCards('t1', 'Recibir', '', 30)}
VAR c3a = ${orderCards('cd', 'Despachar', 'Envío al pañol en ', 8)}
VAR c3b = ${stockCards('Bodega[StockSantiago] = 0', 't1', 'A')}
VAR c4 = ${orderCards('t2', 'Recibir', '', 8)}
VAR c5 = ${stockCards('Bodega[StockPanol] = 0', 't2', 'B')}
RETURN
${q(`<div style='${FONT}height:100vh;box-sizing:border-box;background:${P};border:1px solid ${B};border-radius:16px;color:${T};display:flex;flex-direction:column;padding:16px 18px'><div style='font-size:13px;font-weight:800;letter-spacing:.03em;text-transform:uppercase;padding-bottom:12px'><span style='color:${C}'>▶</span> Flujo de abastecimiento: Planta FLS → CD Santiago → Pañol de la faena</div><div style='flex:1;min-height:0;display:flex;gap:12px'>`)} &
${colHead('Planta FLS', BAD, 'En fabricación · despacho a Santiago', 'nPlanta')} & c1 & "</div></div>" &
${colHead('En tránsito → CD Santiago', C, 'Planta → CD', 'nT1')} & c2 & "</div></div>" &
${colHead('CD FLS Santiago', W, 'Stock y envíos por preparar', 'nCd + nSinCd')} & c3a & c3b & "</div></div>" &
${colHead('En tránsito → Pañol', C, 'CD → faena', 'nT2')} & c4 & "</div></div>" &
${colHead('Pañol de la faena', OK, 'Stock disponible en mina', 'nSinPan')} & c5 & "</div></div>" &
${q(`</div><div style='padding-top:10px;font-size:10.5px;color:${M}'>Órdenes en tránsito generadas de forma sintética. «Despachar» y «Recibir» simulan el avance de la orden (no son funcionales todavía).</div></div>`)}
`);

// texto dinamico del boton "Flujo de abastecimiento  N"
add('Btn Flujo Texto', `"Flujo de abastecimiento  " & (COALESCE([Órdenes En Tránsito], 0))`, 'Tema');
