// ================= PAGINA · SIMULADOR PREDICT+ =================
['HTML Hoja Simulador', 'HTML Sim Banner', 'HTML Sim Fórmula', 'HTML Sim Curva', 'HTML Sim Parámetros', 'HTML Sim Avance', 'HTML Sim Inventario', 'HTML Sim Decisión', 'HTML Sim Bitácora'].forEach(dropMeasure);

// variables comunes (repuesto elegido, parametros y estado de la simulacion)
const SV = `
VAR sku = IFERROR(MINX(VALUES(DimRepuesto[SKU]), DimRepuesto[SKU]), "SKU-FLS-001")
VAR base = LOOKUPVALUE(DimRepuesto[VidaBaseDias], DimRepuesto[SKU], sku)
VAR ltP = LOOKUPVALUE(DimRepuesto[LeadTimePanolDias], DimRepuesto[SKU], sku)
VAR ltS = LOOKUPVALUE(DimRepuesto[LeadTimeSantiagoDias], DimRepuesto[SKU], sku)
VAR ltF = LOOKUPVALUE(DimRepuesto[LeadTimeFabricaDias], DimRepuesto[SKU], sku)
VAR nom = LOOKUPVALUE(DimRepuesto[Repuesto], DimRepuesto[SKU], sku)
VAR pkey = LOOKUPVALUE(DimRepuesto[Repuesto_Key], DimRepuesto[SKU], sku)
VAR ekey = LOOKUPVALUE(DimRepuesto[Equipo_Key], DimRepuesto[SKU], sku)
VAR aiPct = SELECTEDVALUE(SimAbrasion[Abrasividad], 100)
VAR carga = SELECTEDVALUE(SimCarga[Carga], 100)
VAR eff = MAX(5, ROUND(base / ((aiPct / 100) * carga / 100), 0))
VAR eid = IF(HASONEVALUE(Flota[EquipoId]), VALUES(Flota[EquipoId]), MINX(FILTER(ALL(Flota), Flota[Repuesto_Key] = pkey), Flota[EquipoId]))
VAR tag = CALCULATE(MAX(Flota[Tag]), ALL(Flota), Flota[EquipoId] = eid)
VAR faena = CALCULATE(MAX(Flota[Faena]), ALL(Flota), Flota[EquipoId] = eid)
VAR tr0 = COALESCE(CALCULATE(MAX(Flota[TRPct]), ALL(Flota), Flota[EquipoId] = eid), 100)
VAR org = IF(tr0 < 100, POWER(MAX(0, 1 - tr0 / 100), 2 / 3) * eff, 0)
VAR span = MAX(1, eff - org)
VAR av = SELECTEDVALUE(SimAvance[Avance], 0) / 100
VAR cur = org + av * span
VAR trN = MAX(0, (1 - POWER(MIN(1, cur / eff), 1.5)) * 100)
VAR rem = MAX(0, eff - cur)
VAR esc = LEFT(SELECTEDVALUE(SimEscenario[Escenario], "A"), 1)
VAR pan = esc = "A"
VAR san = esc <> "C"
VAR lvl = IF(pan, 1, IF(san, 2, 3))
VAR lt = IF(lvl = 1, ltP, IF(lvl = 2, ltS, ltF))
VAR src = IF(lvl = 1, "Pañol Local", IF(lvl = 2, "CD Santiago", "Planta FLS"))
VAR deficit = eff <= lt
VAR trig = NOT deficit && rem <= lt
VAR st = IF(deficit, "d", IF(trig, "t", "n"))
VAR ccol = IF(st = "d", "var(--bad)", IF(st = "t", IF(lvl = 1, "var(--ok)", IF(lvl = 2, "var(--w)", "var(--bad)")), "var(--ok)"))`;
const n0 = x => `FORMAT(${x}, "0")`;
const n1 = x => `FORMAT(${x}, "0.0", "en-US")`;
const PANEL = `font-family:Segoe UI,Arial,sans-serif;height:100vh;box-sizing:border-box;background:${P};border:1px solid ${B};border-radius:16px;color:${T}`;
const head = (icon, txt, right) => `<div style='display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:800;color:${C};letter-spacing:.04em;text-transform:uppercase'><span>${icon} ${txt}</span>${right ? `<span style='font-family:Consolas,monospace;font-size:11px;font-weight:400;color:${MU};text-transform:none;letter-spacing:0'>${right}</span>` : ''}</div>`;

add('HTML Sim Banner', q(`<div style='${PANEL};position:relative;border-radius:14px'>` +
  `<span style='position:absolute;left:22px;top:24px;font-size:12px;font-weight:800;letter-spacing:.06em;color:${T}'><span style='color:${C}'>▮</span> EQUIPO:</span>` +
  `<span style='position:absolute;left:438px;top:24px;font-size:12px;font-weight:800;letter-spacing:.06em;color:${T}'><span style='color:${C}'>⚙</span> REPUESTO:</span>` +
  `<span style='position:absolute;left:1212px;top:25px;font-size:12px;font-weight:700;color:${MU}'>Escenario Stock:</span></div>`), 'Simulador');

add('HTML Sim Fórmula', `${SV}
RETURN ${q(`<div style='${PANEL};padding:14px 16px'>${head('▦', 'Etiqueta de cálculo dinámico de días de vida útil', 'Ajuste Continuo en Tiempo Real')}<div style='border-top:1px solid ${B};margin:10px 0 12px'></div><div style='display:flex;gap:12px'><div style='flex:1;background:${BG};border:1px solid ${B};border-radius:12px;padding:12px 14px'><div style='font-size:10px;font-weight:800;letter-spacing:.06em;color:${MU};text-transform:uppercase'>Ecuación Teórica:</div><div style='font-family:Consolas,monospace;font-weight:700;font-size:14px;margin-top:8px'>Días Efec. = Vida Base / [ Ai × (Carga / 100) ]</div></div><div style='flex:1;background:color-mix(in srgb, ${C} 10%, ${BG});border:1px solid color-mix(in srgb, ${C} 45%, transparent);border-radius:12px;padding:12px 14px'><div style='font-size:10px;font-weight:800;letter-spacing:.06em;color:${C};text-transform:uppercase'>Sustitución Dinámica con Datos Reales:</div><div style='font-family:Consolas,monospace;font-weight:700;font-size:14px;margin-top:8px;color:${C}'>`)} & "Días Efec. = " & base & " / [ " & ${n1('aiPct / 100')} & " × (" & carga & " / 100) ] = " & eff & " d" & ${q('</div></div></div></div>')}`, 'Simulador');

// ---- curva de desgaste (SVG) ----
const thr = (lt, col, label, level) => `IF(eff - ${lt} - org > 0 && eff - ${lt} - org < span,
    VAR x = 60 + (eff - ${lt} - org) / span * 1080
    VAR act = (lvl = ${level})
    RETURN "<line x1='" & ${n1('x')} & "' y1='35' x2='" & ${n1('x')} & "' y2='270' style='stroke:${col};stroke-width:" & IF(act, 2, 1) & "'" & IF(act, "", " stroke-dasharray='3 3'") & "/><text x='" & ${n1('x - 4')} & "' y='${35 + level * 16}' text-anchor='end' style='fill:${col};font-size:10px;font-weight:" & IF(act, "700", "400") & ";font-family:Consolas,monospace'>" & ${lt} & "d (${label})</text>",
    "")`;
const gridY = [100, 75, 50, 25, 0].map(t => { const y = 35 + 235 * (1 - t / 100); return `<line x1='60' y1='${y}' x2='1140' y2='${y}' style='stroke:${B}'/><text x='52' y='${y + 3}' text-anchor='end' style='fill:${MU};font-size:10px;font-family:Consolas,monospace'>${t}%</text>`; }).join('');
const gridX = [0, 1, 2, 3, 4].map(i => `"<line x1='${60 + 270 * i}' y1='35' x2='${60 + 270 * i}' y2='270' style='stroke:${B}'/><text x='${60 + 270 * i}' y='288' text-anchor='middle' style='fill:${MU};font-size:10px;font-family:Consolas,monospace'>" & ${n0(`span * ${i} / 4`)} & "d</text>"`).join(' & ');
const mcard = (label, valExpr, col) => q(`<div style='flex:1;background:${BG};border:1px solid ${B};border-radius:12px;padding:8px;text-align:center'><div style='font-size:10px;font-weight:600;color:${MU};text-transform:uppercase'>${label}</div><div style='font-size:20px;font-weight:900;font-family:Consolas,monospace;color:`) + ` & ${col} & ` + q(`'>`) + ` & ${valExpr} & ` + q('</div></div>');
add('HTML Sim Curva', `${SV}
VAR cx = 60 + av * 1080
VAR cy = 35 + 235 - trN / 100 * 235
VAR ptsAll = CONCATENATEX(GENERATESERIES(0, 100, 2), VAR t = MAX(0, (1 - POWER((org + span * [Value] / 100) / eff, 1.5)) * 100) RETURN ${n1('60 + [Value] / 100 * 1080')} & "," & ${n1('270 - t / 100 * 235')}, " ", [Value], ASC)
VAR ptsDone = CONCATENATEX(FILTER(GENERATESERIES(0, 100, 2), [Value] <= av * 100), VAR t = MAX(0, (1 - POWER((org + span * [Value] / 100) / eff, 1.5)) * 100) RETURN ${n1('60 + [Value] / 100 * 1080')} & "," & ${n1('270 - t / 100 * 235')}, " ", [Value], ASC) & " " & ${n1('cx')} & "," & ${n1('cy')}
VAR badgeCol = IF(tr0 >= 40, "var(--ok)", IF(tr0 >= 20, "var(--w)", "var(--bad)"))
VAR stTxt = IF(st = "d", "DÉFICIT LOGÍSTICO (VIDA < LT)", IF(st = "t", "REQUISICIÓN: " & UPPER(src), "Estado Normal (" & src & ")"))
VAR mark = IF(trN < 20, "var(--bad)", "var(--c)")
RETURN ${q(`<div style='${PANEL};padding:14px 16px'><div style='display:flex;justify-content:space-between;align-items:center'><div style='display:flex;align-items:center;gap:10px'><span style='color:${C};font-size:15px'>⌁</span><span style='font-size:14px;font-weight:800;text-transform:uppercase;letter-spacing:.03em'>Curva de desgaste - `)} & UPPER(nom) & ${q(`</span>`)} & "<span style='font-family:Consolas,monospace;font-size:10px;font-weight:700;padding:2px 8px;border-radius:6px;color:" & badgeCol & ";border:1px solid " & badgeCol & ";background:color-mix(in srgb, " & badgeCol & " 14%, transparent)'>" & tag & " · " & faena & " · TR inicial " & tr0 & "%</span></div><span style='font-size:12px;font-weight:700;padding:4px 12px;border-radius:999px;color:" & ccol & ";border:1px solid color-mix(in srgb, " & ccol & " 45%, transparent);background:color-mix(in srgb, " & ccol & " 12%, " & "${BG}" & ")'>● " & stTxt & "</span></div>" &
${q(`<div style='margin-top:10px;background:${BG};border:1px solid ${B};border-radius:12px;overflow:hidden'><svg viewBox='0 0 1180 320' preserveAspectRatio='xMidYMid meet' style='width:100%;height:330px;display:block' xmlns='http://www.w3.org/2000/svg'><text x='600' y='170' text-anchor='middle' style='fill:${C};opacity:.08;font-size:110px;font-weight:900'>FLS</text>${gridY}`)} & ${gridX} &
"<text transform='translate(18,152) rotate(-90)' text-anchor='middle' style='fill:${MU};font-size:11px;font-weight:700'>TR - TIEMPO RESTANTE (%)</text><text x='600' y='312' text-anchor='middle' style='fill:${MU};font-size:11px;font-weight:700'>" & IF(org > 0, "DÍAS DESDE EL TR INICIAL (" & ${n0('span')} & "d RESTANTES)", "DÍAS ÚTILES AJUSTADOS POR PARÁMETROS (TOTAL: " & ${n0('span')} & "d)") & "</text>" &
${thr('ltF', 'var(--bad)', 'FÁBRICA', 3)} & ${thr('ltS', 'var(--w)', 'SANTIAGO', 2)} & ${thr('ltP', 'var(--ok)', 'PAÑOL', 1)} &
"<polyline points='" & ptsAll & "' style='fill:none;stroke:var(--b2);stroke-width:3'/><polyline points='" & ptsDone & "' style='fill:none;stroke:" & mark & ";stroke-width:4'/><circle cx='" & ${n1('cx')} & "' cy='" & ${n1('cy')} & "' r='13' style='fill:" & mark & ";opacity:.22'/><circle cx='" & ${n1('cx')} & "' cy='" & ${n1('cy')} & "' r='8' style='fill:${BG};stroke:" & mark & ";stroke-width:2.5'/><text x='" & ${n1('cx + 14')} & "' y='" & ${n1('cy - 8')} & "' style='fill:${T};font-size:11px;font-weight:700;font-family:Consolas,monospace'>" & ${n1('trN')} & "% TR (" & ${n0('rem')} & "d rest.)</text><text x='" & ${n1('cx + 14')} & "' y='" & ${n1('cy + 5')} & "' style='fill:${MU};font-size:9px'>Día Op: " & ${n0('cur - org')} & "d / " & ${n0('span')} & "d (Ai: " & ${n1('aiPct / 100')} & ")</text></svg></div>" &
${q(`<div style='display:flex;gap:12px;margin-top:10px'>`)} & ${mcard('Vida restante (TR)', n1('trN') + ' & " %"', q('var(--c)'))} & ${mcard('Días restantes reales', n0('rem') + ' & " d"', q('var(--bad)'))} & ${mcard('Vida útil ajustada', 'eff & " d"', q('var(--ok)'))} & ${mcard('Días operados', n0('cur - org') + ' & " d"', q('var(--t2)'))} & "</div></div>"`, 'Simulador');

add('HTML Sim Parámetros', `${SV}
RETURN ${q(`<div style='${PANEL};padding:14px 16px'>${head('☰', 'Parámetros modificadores de vida útil', 'Simulación Dinámica')}<div style='border-top:1px solid ${B};margin:10px 0 12px'></div><div style='display:flex;gap:14px'>`)} &
"<div style='flex:1;background:${BG};border:1px solid ${B};border-radius:12px;padding:12px 14px;box-sizing:border-box;height:116px;position:relative'><div style='display:flex;justify-content:space-between;font-size:13px'><b style='color:${T}'>Abrasividad Mineral (Ai):</b><b style='font-family:Consolas,monospace;color:${C}'>" & aiPct & " %</b></div><div style='position:absolute;left:14px;right:14px;bottom:10px;font-size:10px;color:${MU}'>100 % = abrasividad nominal. Un valor mayor acelera el desgaste y reduce los días totales.</div></div>" &
"<div style='flex:1;background:${BG};border:1px solid ${B};border-radius:12px;padding:12px 14px;box-sizing:border-box;height:116px;position:relative'><div style='display:flex;justify-content:space-between;font-size:13px'><b style='color:${T}'>Carga / Tonelaje Planta:</b><b style='font-family:Consolas,monospace;color:${W}'>" & carga & " %</b></div><div style='position:absolute;left:14px;right:14px;bottom:10px;font-size:10px;color:${MU}'>Operar sobre 100% incrementa la tasa de consumo operacional.</div></div></div></div>"`, 'Simulador');

add('HTML Sim Avance', q(`<div style='${PANEL}'></div>`), 'Simulador');
add('Tema Sim Span', `${SV}\nRETURN ROUND(span, 0)`, 'Simulador');

// ---- inventario ----
const nodeRow = (n, nm, ltExpr, ok) =>
  q(`<div style='display:flex;justify-content:space-between;align-items:center;background:${BG};border:1px solid ${B};border-radius:12px;padding:12px 14px;margin-top:10px'><div><div style='font-size:12px;font-weight:700'>${n}. ${nm}</div><div style='font-size:10px;color:${MU};margin-top:3px'>Lead Time: `) + ` & ${ltExpr} & ` + q(' Días</div></div>') + ` & ${ok} & ` + q('</div>');
const chipOk = cond => `IF(${cond}, "<span style='font-size:12px;font-weight:700;padding:5px 14px;border-radius:8px;color:var(--ok);border:1px solid color-mix(in srgb, var(--ok) 40%, transparent);background:color-mix(in srgb, var(--ok) 14%, transparent)'>✓ Disponible</span>", "<span style='font-size:12px;font-weight:700;padding:5px 14px;border-radius:8px;color:var(--bad);border:1px solid color-mix(in srgb, var(--bad) 40%, transparent);background:color-mix(in srgb, var(--bad) 14%, transparent)'>✕ Agotado</span>")`;
add('HTML Sim Inventario', `${SV}
RETURN ${q(`<div style='${PANEL};padding:14px 16px'>${head('▤', 'Estado del inventario', '')}`)} & ${nodeRow(1, 'Pañol Local (Faena)', 'ltP', chipOk('pan'))} & ${nodeRow(2, 'CD FLS Santiago', 'ltS', chipOk('san'))} & ${nodeRow(3, 'Planta / Fábrica FLS', 'ltF', q(`<span style='font-size:12px;font-weight:700;padding:5px 14px;border-radius:8px;color:${C};border:1px solid color-mix(in srgb, ${C} 40%, transparent);background:color-mix(in srgb, ${C} 14%, transparent)'>Bajo Pedido</span>`))} & ${q('</div>')}`, 'Simulador');

// ---- decision ----
add('HTML Sim Decisión', `${SV}
VAR titulo = IF(st = "d", "ALERTA CRÍTICA: DÉFICIT LOGÍSTICO EXTREMO", IF(st = "t", SWITCH(lvl, 1, "REQUISICIÓN DE PAÑOL LOCAL", 2, "DISPARO DE REORDEN (SANTIAGO)", "EMISIÓN DE ORDEN A FÁBRICA FLS"), "OPERACIÓN NORMAL"))
VAR dtxt = IF(st = "d", "[DÉFICIT ESTRUCTURAL] La vida útil ajustada (" & eff & "d) es menor al Lead Time de " & src & " (" & lt & "d). Se requiere rediseño urgente de material.", IF(st = "t", "[REORDEN PREVENTIVO] Los días restantes (" & ${n0('rem')} & "d) alcanzaron el Lead Time de " & src & " (" & lt & "d). Emitir solicitud.", "Componente " & nom & " operando con " & ${n0('rem')} & "d restantes sobre el margen de reposición (" & src & ")."))
VAR trigTxt = IF(st = "d", "Vida Útil (" & eff & "d) ≤ LT (" & lt & "d)", IF(st = "t", "Días Rest. (" & ${n0('rem')} & "d) ≤ LT (" & lt & "d)", "Aviso cuando Días Rest. ≤ " & lt & " Días"))
VAR ico = IF(st = "d", "⚠", IF(st = "t", SWITCH(lvl, 1, "▣", 2, "➜", "▲"), "◆"))
RETURN ${q(`<div style='${PANEL};padding:16px 18px;`)} & "background:" & IF(st = "n", "${P}", "color-mix(in srgb, " & ccol & " 10%, ${P})") & ";border-color:" & IF(st = "n", "${B}", "color-mix(in srgb, " & ccol & " 55%, transparent)") & "'>" &
"<div style='display:flex;justify-content:space-between;align-items:center'><span style='font-family:Consolas,monospace;font-size:10px;font-weight:700;letter-spacing:.14em;color:${MU};text-transform:uppercase'>Decisión Automática Predict+</span><span style='width:12px;height:12px;border-radius:50%;background:" & ccol & "'></span></div>" &
"<div style='display:flex;gap:12px;margin-top:14px'><div style='width:44px;height:44px;flex-shrink:0;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:20px;color:" & ccol & ";border:1px solid color-mix(in srgb, " & ccol & " 40%, transparent);background:color-mix(in srgb, " & ccol & " 16%, transparent)'>" & ico & "</div><div><div style='font-size:14px;font-weight:800;color:" & IF(st = "n", "${T}", ccol) & "'>" & titulo & "</div><div style='font-size:12px;line-height:1.45;margin-top:4px;color:${T}'>" & dtxt & "</div></div></div>" &
"<div style='border-top:1px solid ${B};margin-top:16px;padding-top:12px;font-size:12px'><div style='display:flex;justify-content:space-between;margin-bottom:8px'><span style='color:${MU}'>Punto de Disparo Requerido:</span><b style='font-family:Consolas,monospace;color:${C}'>" & trigTxt & "</b></div><div style='display:flex;justify-content:space-between'><span style='color:${MU}'>Origen de Cumplimiento:</span><b style='font-family:Consolas,monospace;color:" & ccol & "'>" & src & "</b></div></div></div>"`, 'Simulador');

// ---- bitacora ----
add('HTML Sim Bitácora', `${SV}
VAR eq = LOOKUPVALUE(DimEquipo[Equipo], DimEquipo[Equipo_Key], ekey)
VAR qP = LOOKUPVALUE(Bodega[StockPanol], Bodega[SKU], sku)
VAR qS = LOOKUPVALUE(Bodega[StockSantiago], Bodega[SKU], sku)
RETURN ${q(`<div style='${PANEL};padding:14px 16px'>${head('◷', 'Bitácora IoT', '')}<div style='margin-top:10px;background:${BG};border:1px solid ${B};border-radius:12px;padding:10px 12px;font-family:Consolas,monospace;font-size:10px;line-height:1.55;color:${MU}'>`)} &
"<div>[Día " & ${n0('cur - org')} & "] Cargado " & tag & " (" & faena & "), TR inicial " & tr0 & "%. Stock: Pañol " & COALESCE(qP, 0) & " un, CD Santiago " & COALESCE(qS, 0) & " un.</div>" &
"<div>[Día 0] Repuesto seleccionado: " & nom & " (" & base & "d nominal).</div><div>[Día 0] Equipo FLS seleccionado: " & eq & ".</div>" &
IF(st = "d", "<div style='color:var(--bad)'>[ALERTA ROJA] Déficit estructural para " & nom & ": vida útil (" & eff & "d) menor al Lead Time (" & lt & "d) de " & src & ".</div>", IF(st = "t", "<div style='color:" & ccol & "'>[REORDEN] Disparo preventivo de reposición desde " & src & " (" & ${n0('rem')} & "d rest.).</div>", "")) & "</div></div>"`, 'Simulador');
