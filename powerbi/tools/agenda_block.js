// ================= PAGINA 3 · AGENDA DE MANTENCIONES =================
['HTML KPIs Cobertura', 'HTML Agenda', 'HTML Mantenciones Por Mes', 'HTML Agenda Cabecera', 'HTML KPIs Agenda', 'HTML Agenda Día'].forEach(dropMeasure);

add('Tema Texto Ag', `IF(COUNTROWS(Agenda) > 0, IF([Tema Claro], "claro", "oscuro"))`, 'Tema');
add('Tema Slicer Texto', `IF([Tema Claro], "#0f172a", "#ffffff")`, 'Tema');
add('Tema Slicer Fondo', `IF([Tema Claro], "#f1f5f9", "#020617")`, 'Tema');
add('Agenda Total', `CALCULATE(COUNTROWS(Agenda), ALL(Agenda))`, 'Agenda');

const calIco = `<svg width='18' height='18' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg' style='vertical-align:-3px;margin-right:8px'><rect x='3' y='4' width='18' height='17' rx='2' fill='${C}'/><rect x='3' y='4' width='18' height='5' fill='${C}'/><g fill='${P}'><rect x='6' y='11' width='3' height='3'/><rect x='10.5' y='11' width='3' height='3'/><rect x='15' y='11' width='3' height='3'/><rect x='6' y='16' width='3' height='3'/><rect x='10.5' y='16' width='3' height='3'/></g></svg>`;
add('HTML Agenda Cabecera', q(`<div style='${FONT}height:100vh;box-sizing:border-box;padding:16px 18px;background:${P};border:1px solid ${B};border-radius:16px'>` +
  `<div style='font-size:16px;font-weight:800;color:${T}'>${calIco}Agenda de mantenciones</div>` +
  `<div style='font-size:12px;color:${MU};margin-top:6px;max-width:760px;line-height:1.35'>Fecha sugerida para cambiar el repuesto principal de cada equipo: se calcula con el pronóstico de vida remanente (escenario prudente, menos 5 días de margen) y se ajusta a día hábil. <span style='color:${W}'>Datos sintéticos.</span></div></div>`));

const kcard = (label, valExpr, colExpr, subExpr) =>
  q(`<div style='flex:1;min-width:0;background:${P};border:1px solid ${B};border-radius:12px;padding:10px 14px;${FONT}'><div style='font-size:10px;color:${M};text-transform:uppercase'>${label}</div><div style='font-size:20px;font-weight:800;font-family:Consolas,monospace;margin-top:2px;color:`) +
  ` & ${colExpr} & ` + q(`'>`) + ` & ${valExpr} & ` + q(`</div><div style='font-size:10px;color:${MU};font-family:Consolas,monospace;margin-top:4px'>`) + ` & ${subExpr} & ` + q('</div></div>');
add('HTML KPIs Agenda', `
VAR n = COUNTROWS(Agenda) + 0
VAR t30 = FILTER(Agenda, Agenda[Dias] <= 30)
VAR n30 = COUNTROWS(t30) + 0
VAR h30 = SUMX(t30, Agenda[DuracionH]) + 0
VAR urg = COUNTROWS(FILTER(Agenda, Agenda[Prioridad] = "Urgente")) + 0
VAR late = SUMX(Agenda, Agenda[PedidoAtrasado]) + 0
RETURN ${kpiRow([
  kcard('Mantenciones programadas', 'FORMAT(n, "#,0")', q(C), q('con los filtros actuales')),
  kcard('Próximos 30 días', 'FORMAT(n30, "#,0")', `IF(n30 > 0, "${W}", "${OK}")`, 'FORMAT(h30, "#,0") & " h de trabajo estimadas"'),
  kcard('Urgentes (≤ 7 días)', 'FORMAT(urg, "#,0")', `IF(urg > 0, "${BAD}", "${OK}")`, q('prioridad máxima')),
  kcard('Pedidos de repuesto atrasados', 'FORMAT(late, "#,0")', `IF(late > 0, "${BAD}", "${OK}")`, q('la fecha de pedido ya pasó')),
])}`, 'Agenda');

// panel del dia: toma la fecha seleccionada (o la mas proxima) y lista sus mantenciones
const dchip = (t) => `<span style='font-size:10px;font-weight:700;padding:3px 9px;border-radius:8px;background:${B};border:1px solid ${B};color:${C};margin-right:6px'>${t}</span>`;
add('HTML Agenda Día', `
VAR d = MIN(Agenda[Fecha])
VAR t = FILTER(Agenda, Agenda[Fecha] = d)
VAR n = COUNTROWS(t)
VAR titulo = IF(ISBLANK(d), "Sin mantenciones", FORMAT(d, "dddd, d \\d\\e mmmm \\d\\e yyyy", "es-CL") & " · " & n & IF(n = 1, " mantención", " mantenciones"))
VAR cards =
  CONCATENATEX(
    t,
    VAR pc = IF(Agenda[Prioridad] = "Urgente", "${BAD}", IF(Agenda[Prioridad] = "Próxima", "${W}", "${OK}"))
    VAR ped = IF(Agenda[PedidoAtrasado] = 1, "<span style='color:${BAD};font-weight:800'>YA</span>", FORMAT(Agenda[PedirAntes], "dd mmm yyyy", "es-CL"))
    RETURN
      ${q(`<div style='border:1px solid ${B};background:${BG};border-radius:12px;padding:12px 14px;margin-bottom:10px;font-size:12px'><div style='display:flex;justify-content:space-between;align-items:center'><span style='font-family:Consolas,monospace;font-weight:800;color:${C}'>`)} & Agenda[Tag] & ${q(`</span><span style='font-size:10px;font-weight:700;padding:1px 10px;border-radius:999px;border:1px solid `)} & pc & ${q(';color:')} & pc & ${q(`'>`)} & Agenda[Prioridad] & ${q(`</span></div><div style='font-weight:800;color:${T};margin-top:4px'>`)} & Agenda[Modelo] & ${q(`</div><div style='color:${MU}'>`)} & Agenda[Faena] &
      ${q(`</div><div style='margin-top:8px;color:${T}'><span style='color:${MU}'>Parte:</span> `)} & Agenda[Parte] & ${q(`</div><div style='display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;font-family:Consolas,monospace;font-size:11px;color:${T}'><div><div style='color:${MU}'>Duración</div>`)} & Agenda[DuracionH] & ${q(` h</div><div><div style='color:${MU}'>TR actual</div>`)} & Agenda[TRPct] & ${q(` %</div><div><div style='color:${MU}'>Repuesto en</div>`)} & Agenda[Nodo] & ${q(`</div><div><div style='color:${MU}'>Pedir antes del</div>`)} & ped &
      ${q(`</div></div><div style='margin-top:10px'>${dchip('☰ Ver equipo')}${dchip('⌇ Simular')}${dchip('▤ Bodega')}${dchip('⌁ Pronóstico')}</div></div>`)},
    "", Agenda[Tag], ASC)
RETURN ${q(`<div style='${FONT}height:100vh;overflow:auto;box-sizing:border-box;padding:16px;background:${P};border:1px solid ${B};border-radius:16px;color:${T}'><div style='font-size:14px;font-weight:800;margin-bottom:12px'>`)} & titulo & ${q('</div>')} & IF(n = 0, ${q(`<div style='font-size:12px;color:${MU}'>No hay mantenciones programadas con los filtros actuales.</div>`)}, cards) & ${q('</div>')}`, 'Agenda');
