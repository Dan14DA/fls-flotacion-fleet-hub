const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ROOT = require('path').resolve(__dirname, '..').replace(/\\/g, '/');
const SM = ROOT + '/FLS-Flotacion.SemanticModel/definition/tables/_Medidas.tmdl';
const PAGES = ROOT + '/FLS-Flotacion.Report/definition/pages';
const html = fs.readFileSync(ROOT + '/FLS - Flotación_v4.html', 'utf8');
const CHILE = html.match(/id="chile-path" class="map-chile" d="([^"]+)"/)[1];

// ---------- paleta ----------
const BG = 'var(--bg)', P = 'var(--p)', B = 'var(--b)', T = 'var(--t)', M = 'var(--m)', C = 'var(--c)', OK = 'var(--ok)', W = 'var(--w)', BAD = 'var(--bad)', T2 = 'var(--t2)', MU = 'var(--mu)';
const FONT = "font-family:Segoe UI,Arial,sans-serif;";
const q = s => '"' + s + '"';                 // literal DAX
const fmtN = x => `FORMAT(${x},"0.0##","en-US")`; // numero con punto decimal
const stateCol = x => `SWITCH(${x},"Normal","${OK}","Alerta Preventiva","${W}","${BAD}")`;

// tarjeta KPI: label literal, valor = expresion DAX que devuelve texto
const card = (label, valExpr, color) =>
  q(`<div style='flex:1;min-width:0;background:${P};border:1px solid ${B};border-radius:12px;padding:10px 14px;${FONT}'>` +
    `<div style='font-size:11px;color:${M};text-transform:uppercase;letter-spacing:.05em'>${label}</div>` +
    `<div style='font-size:30px;font-weight:800;color:${color};font-family:Consolas,monospace;margin-top:4px'>`) +
  ` & ${valExpr} & ` + q('</div></div>');
const kpiRow = cards => q(`<div style='display:flex;gap:12px;height:100vh;box-sizing:border-box;padding:2px'>`) + ' & ' + cards.join(' & ') + ' & ' + q('</div>');
const title = (t, sub) => q(`<div style='${FONT}height:100vh;box-sizing:border-box;padding:12px 8px;display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid ${C}'>` +
  `<div><div style='font-size:26px;font-weight:800;color:${T}'>${t}</div><div style='font-size:12px;color:${M};margin-top:2px'>${sub}</div></div>` +
  `<div style='font-size:13px;font-weight:800;color:${C};letter-spacing:.12em'>FLS · FLOTACIÓN</div></div>`);

const th = l => `<th style='text-align:left;padding:8px 10px;font-size:11px;color:${M};text-transform:uppercase;letter-spacing:.04em;font-weight:600'>${l}</th>`;
const tableWrap = (heads, rowsVar) =>
  q(`<div style='${FONT}height:100vh;overflow:auto;box-sizing:border-box;background:${P};border:1px solid ${B};border-radius:12px'>` +
    `<table style='width:100%;border-collapse:collapse;font-size:12.5px;color:${T}'><thead><tr style='position:sticky;top:0;background:${P};border-bottom:1px solid ${B}'>` +
    heads.map(th).join('') + `</tr></thead><tbody>`) + ` & ${rowsVar} & ` + q('</tbody></table></div>');
const td = (inner, extra = '') => `<td style='padding:7px 10px;${extra}'>` + inner + '</td>';
const chip = (txtExpr, colExpr) => q(`<span style='display:inline-block;padding:2px 9px;border-radius:999px;font-size:11px;font-weight:700;border:1px solid `) + ` & ${colExpr} & ` + q(`;color:`) + ` & ${colExpr} & ` + q(`'>`) + ` & ${txtExpr} & ` + q('</span>');
const bar = (pctExpr, colExpr) => q(`<div style='display:flex;align-items:center;gap:8px'><div style='flex:1;height:7px;border-radius:4px;background:${B};overflow:hidden;min-width:60px'><div style='height:100%;width:`) + ` & ${pctExpr} & ` + q(`%;background:`) + ` & ${colExpr} & ` + q(`'></div></div><span style='font-family:Consolas,monospace;width:34px;text-align:right'>`) + ` & ${pctExpr} & ` + q('%</span></div>');
const row = cells => q(`<tr style='border-bottom:1px solid ${B}'>`) + ' & ' + cells.join(' & ') + ' & ' + q('</tr>');
const tdE = (expr, extra = '') => q(`<td style='padding:7px 10px;${extra}'>`) + ` & ${expr} & ` + q('</td>');
const tdL = (lit, extra = '') => q(td(lit, extra));

const measures = [];
const add = (name, expr, folder = 'HTML') => measures.push({ name, expr, folder });

// ================= PAGINA 1 · FLOTA Y SLA (version fiel al original) =================
const MAPA = (() => {
  const lands = [...html.matchAll(/<path class="map-land" d="([^"]+)"\/>/g)].map(m => m[1]);
  const regs = html.match(/id="map-regions"[^>]*>(.*?)<\/g>/s)[1];
  const lines = [...regs.matchAll(/y1="([\d.]+)"/g)].map(m => m[1]);
  const labels = [...regs.matchAll(/<text class="map-reg" x="425" y="([\d.]+)" text-anchor="end">([^<]+)<\/text>/g)].map(m => [m[1], m[2]]);
  return { lands, lines, labels };
})();

add('HTML Título Flota', q(`<div style='${FONT}height:100vh;box-sizing:border-box;padding:6px 16px;display:flex;align-items:center;gap:12px;background:${P};border:1px solid ${B};border-radius:14px'>` +
  `<div style='width:40px;height:40px;border-radius:10px;background:#0b2a6b;border:1px solid #1d4ed8;color:#ffffff;font-weight:900;font-size:15px;display:flex;align-items:center;justify-content:center'>FLS</div>` +
  `<div><div style='display:flex;align-items:center;gap:10px'><span style='font-size:18px;font-weight:800;color:${T}'>FLS - Flotación</span>` +
  `<span style='font-size:10px;font-weight:700;color:${OK};background:color-mix(in srgb, ${OK} 16%, transparent);border:1px solid color-mix(in srgb, ${OK} 55%, transparent);border-radius:6px;padding:2px 8px'>Chile Fleet Hub</span></div>` +
  `<div style='font-size:12.8px;color:${M};margin-top:2px;white-space:nowrap'>Control Logístico, Selección de Componentes y Monitoreo de Base Instalada</div></div></div>`));

const svgI = (inner) => `<svg width='22' height='22' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'>${inner}</svg>`;
const ICON = {
  // industria: nave con techo en dientes de sierra y chimenea
  fab: svgI(`<path d='M2.5 21.5V10.5l5.5 3.5v-3.5l5.5 3.5v-3.5l5.5 3.5V5h3v16.5z' fill='${C}'/><rect x='5' y='17' width='2.2' height='2.6' fill='${BG}'/><rect x='10' y='17' width='2.2' height='2.6' fill='${BG}'/><rect x='15' y='17' width='2.2' height='2.6' fill='${BG}'/>`),
  // check dentro de un circulo relleno
  ok: svgI(`<circle cx='12' cy='12' r='10' fill='${OK}'/><path d='M7.2 12.4l3.2 3.2 6.4-6.8' fill='none' stroke='${BG}' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/>`),
  // triangulo de advertencia relleno con signo de exclamacion
  warn: svgI(`<path d='M12 2.8l10.2 17.6a.6.6 0 0 1-.5.9H2.3a.6.6 0 0 1-.5-.9z' fill='${W}'/><rect x='11' y='9' width='2' height='6' rx='1' fill='${BG}'/><circle cx='12' cy='17.6' r='1.2' fill='${BG}'/>`),
  // llave inglesa y destornillador cruzados (mantencion)
  bad: svgI(`<g fill='none' stroke='${BAD}' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'><path d='M4.5 19.5l8.2-8.2'/><path d='M15.2 8.8a3.6 3.6 0 1 1 3-3l-2 .6-.9-.9.6-2a3.6 3.6 0 0 0-1.9 2.4 3.6 3.6 0 0 0 1.2 3.9z' fill='${BAD}' stroke='none'/><path d='M19.5 19.5l-8-8'/><path d='M6 4l3.2 1 1.2 3.4-2.4 2.4-3.4-1.2L3.6 6.4z' fill='${BAD}' stroke='none'/></g>`),
};
const card2 = (label, valExpr, color, icon) =>
  q(`<div style='flex:1;min-width:0;background:${P};border:1px solid ${B};border-radius:14px;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;${FONT}'>` +
    `<div><div style='font-size:10.5px;color:${T};text-transform:uppercase;letter-spacing:.04em'>${label}</div>` +
    `<div style='font-size:26px;font-weight:800;color:${color};font-family:Consolas,monospace;margin-top:2px'>`) + ` & ${valExpr} & ` +
  q(`</div></div><div style='width:46px;height:46px;border-radius:12px;background:color-mix(in srgb, ${color} 14%, transparent);border:1px solid color-mix(in srgb, ${color} 40%, transparent);display:flex;align-items:center;justify-content:center'>${icon}</div></div>`);

add('HTML KPIs Flota', kpiRow([
  card2('Total equipos Chile', 'FORMAT(COALESCE([Equipos],0),"#,0")', C, ICON.fab),
  card2('Estado normal', 'FORMAT(COALESCE([Equipos Normales],0),"#,0")', OK, ICON.ok),
  card2('Alerta preventiva', 'FORMAT(COALESCE([Equipos En Alerta],0),"#,0")', W, ICON.warn),
  card2('En mantención', 'FORMAT(COALESCE([Equipos En Mantención],0),"#,0")', BAD, ICON.bad),
]));

const trChip = (trE) => q(`<span style='display:inline-block;min-width:30px;text-align:center;padding:1px 8px;border-radius:999px;font-size:10.5px;font-weight:800;font-family:Consolas,monospace;background:`) +
  ` & ${trE}c & ` + q(`22;color:`) + ` & ${trE}c & ` + q(`;border:1px solid `) + ` & ${trE}c & ` + q(`66'>`) + ` & ${trE}v & ` + q('%</span>');

add('HTML Tabla Flota', `
VAR total = CALCULATE([Equipos], REMOVEFILTERS(Flota), REMOVEFILTERS(DimFaena), REMOVEFILTERS(ContratoFaena))
VAR shown = COALESCE([Equipos], 0)
VAR filas =
  CONCATENATEX(
    Flota,
    VAR trv = Flota[TRPct]
    VAR est = Flota[Estado]
    VAR col = ${stateCol('est')}
    VAR trc = IF(trv < 20, "${BAD}", IF(trv < 40, "${W}", "${OK}"))
    VAR ico = IF(est = "Normal", "✓ ", IF(est = "Alerta Preventiva", "▲ ", "✕ "))
    RETURN ${row([
      tdE('Flota[Tag]', `color:${C};font-family:Consolas,monospace;font-weight:700`),
      tdE('Flota[Modelo]', 'font-weight:700'),
      tdE('RELATED(DimRepuesto[Repuesto])'),
      tdE('Flota[Faena]', 'font-weight:700'),
      tdE('RELATED(DimFaena[Region])', `color:${M};font-family:Consolas,monospace`),
      tdE('RELATED(DimFaena[Mineral])', `font-family:Consolas,monospace`),
      tdE(q(`<span style='display:inline-block;min-width:30px;text-align:center;padding:1px 8px;border-radius:999px;font-size:10.5px;font-weight:800;font-family:Consolas,monospace;background:`) + ' & trc & ' + q(`22;color:`) + ' & trc & ' + q(`;border:1px solid `) + ' & trc & ' + q(`66'>`) + ' & trv & ' + q('%</span>')),
      tdE(q(`<span style='display:inline-block;padding:2px 10px;border-radius:999px;font-size:10.5px;font-weight:700;background:`) + ' & col & ' + q(`1f;color:`) + ' & col & ' + q(`;border:1px solid `) + ' & col & ' + q(`66'>`) + ' & ico & est & ' + q('</span>')),
      tdL(`<span style='display:inline-block;padding:3px 10px;border-radius:8px;font-size:10.5px;font-weight:700;color:${C};background:${B};border:1px solid var(--b2)'>↗ Simular</span>`),
    ])},
    "", Flota[EquipoId], ASC)
RETURN
${q(`<div style='${FONT}height:100vh;display:flex;flex-direction:column;box-sizing:border-box;background:${P};border:1px solid ${B};border-radius:16px;color:${T}'>` +
  `<div style='flex:1;overflow:auto'><table style='width:100%;border-collapse:collapse;font-size:12px'><thead><tr style='position:sticky;top:0;background:${P};border-bottom:1px solid ${B}'>` +
  ['PN / Tag', 'Equipo Modelo', 'Componente Principal', 'Faena', 'Región', 'Mineral', 'TR', 'Estado', 'Acción'].map(th).join('') + `</tr></thead><tbody>`)} & filas &
${q(`</tbody></table></div><div style='display:flex;justify-content:space-between;padding:8px 16px;border-top:1px solid ${B};font-family:Consolas,monospace;font-size:11px;color:${M}'><span>Mostrando `)} & shown & ${q(' de ')} & total & ${q(` equipos en Chile</span><span>País: Chile</span></div></div>`)}
`);

add('HTML Mapa Faenas', `
VAR isF = ISFILTERED(DimFaena[Faena]) || ISFILTERED(DimFaena[Mineral])
VAR sel = VALUES(DimFaena[Faena])
VAR one = HASONEVALUE(DimFaena[Faena])
VAR selNom = IF(one, SELECTEDVALUE(DimFaena[Faena]), "Todas (" & FORMAT(COALESCE([Equipos],0),"#,0") & " Equipos)")
VAR pctCon = DIVIDE([Faenas Con Contrato], COUNTROWS(ContratoFaena))
VAR pts =
  CONCATENATEX(
    ALL(DimFaena),
    VAR f = DimFaena[Faena]
    VAR x = DimFaena[MapaX]
    VAR y = DimFaena[MapaY]
    VAR ly = DimFaena[MapaEtiquetaY]
    VAR isR = DimFaena[MapaLado] = "R"
    VAR n = CALCULATE([Equipos], REMOVEFILTERS(DimFaena), Flota[Faena] = f)
    VAR con = CALCULATE(COUNTROWS(ContratoFaena), REMOVEFILTERS(DimFaena), ContratoFaena[Faena] = f, ContratoFaena[ConContrato] = TRUE()) > 0
    VAR active = isF && f IN sel
    VAR dim = isF && NOT(f IN sel)
    VAR fill = IF(active, "#FFB703", IF(con, "${OK}", "${BAD}"))
    VAR r = IF(active, "6.5", "4.8")
    VAR op = IF(dim, "0.3", "1")
    VAR ldr = IF(isR, "M" & ${fmtN('x')} & " " & ${fmtN('y')} & "L250 " & ${fmtN('ly')} & "H264", "M" & ${fmtN('x')} & " " & ${fmtN('y')} & "H114")
    VAR tx = IF(isR, "268", "112")
    VAR anchor = IF(isR, "start", "end")
    VAR tcol = IF(active, "#FFB703", "${M}")
    RETURN
      "<g opacity='" & op & "'><title>" & f & " · " & n & " equipos · " & IF(con, "con contrato", "sin contrato") & "</title>" &
      "<path d='" & ldr & "' stroke='#475569' stroke-width='1' fill='none'/>" &
      "<circle cx='" & ${fmtN('x')} & "' cy='" & ${fmtN('y')} & "' r='" & r & "' fill='" & fill & "' stroke='#050b1a' stroke-width='1.6'/>" &
      "<text x='" & tx & "' y='" & ${fmtN('ly + 3.5')} & "' text-anchor='" & anchor & "' font-size='9.5' font-weight='" & IF(active, "800", "700") & "' fill='" & tcol & "' font-family='Segoe UI,Arial'>" & f & " <tspan fill='var(--mu)' font-weight='400'>· " & n & "</tspan></text></g>",
    "")
RETURN
${q(`<div style='${FONT}height:100vh;box-sizing:border-box;background:${P};border:1px solid ${B};border-radius:16px;padding:12px;display:flex;flex-direction:column'>` +
  `<div style='color:${C};font-weight:800;font-size:12px;letter-spacing:.04em'>▣ FILTRO POR FAENA EN CHILE</div><div style='color:${M};font-size:10.5px;margin:2px 0 8px 18px'>Seleccione una faena con el segmentador para filtrar la flota</div>` +
  `<div style='flex:1;min-height:0;position:relative;background:#050b1a;border:1px solid ${B};border-radius:12px;overflow:hidden'>` +
  `<svg viewBox='0 0 431 732' style='position:absolute;top:0;left:0;width:100%;height:100%' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='xMidYMid meet'>` +
  `<rect width='431' height='732' fill='#050b1a'/>` +
  [108, 308, 508, 708].map((y, i) => `<line x1='0' x2='431' y1='${y}' y2='${y}' stroke='#1e2d4a' stroke-width='.8' stroke-dasharray='3 4'/><text x='8' y='${y - 4}' font-size='9' fill='var(--mu)' letter-spacing='1.4' font-weight='600'>${[20, 25, 30, 35][i]}°S</text>`).join('') +
  MAPA.lands.map(d => `<path d='${d}' fill='#0f1b33' stroke='#1e2d4a' stroke-width='1'/>`).join('') +
  `<path d='${CHILE}' fill='#12325c' stroke='#00D8F6' stroke-width='1.4' stroke-linejoin='round'/>` +
  MAPA.lines.map(y => `<line x1='150' x2='300' y1='${y}' y2='${y}' stroke='#7DEBFF' stroke-width='1' stroke-dasharray='5 4' stroke-opacity='.45'/>`).join('') +
  MAPA.labels.map(([y, t]) => `<text x='425' y='${y}' text-anchor='end' font-size='7.5' font-weight='700' fill='#7DEBFF' letter-spacing='.5' opacity='.85'>${t}</text>`).join('') +
  `<text x='300' y='70' font-size='9' fill='var(--mu)' letter-spacing='1.5' font-weight='600'>BOLIVIA</text><text x='330' y='470' font-size='9' fill='var(--mu)' letter-spacing='1.5' font-weight='600'>ARGENTINA</text>` +
  `<text transform='translate(22 310) rotate(-90)' font-size='9' fill='var(--mu)' letter-spacing='1.5' font-weight='600'>OCÉANO PACÍFICO</text>`)}
& pts &
${q(`</svg>`)} &
${q(`<div style='position:absolute;top:8px;left:8px;background:var(--p)e6;border:1px solid ${B};border-radius:8px;padding:6px 10px;font-family:Consolas,monospace;font-size:10px;color:${T}'><div style='color:${M};font-weight:700'>Faena Seleccionada:</div><div style='color:${C};font-weight:800;font-size:12px'>`)} & selNom & ${q(`</div></div>`)} &
${q(`<div style='position:absolute;top:58px;left:8px;background:var(--p)e6;border:1px solid ${B};border-radius:8px;padding:6px 10px;font-family:Consolas,monospace;font-size:10px;line-height:1.7;color:${T}'><div style='color:${M};font-weight:700'>Contrato de servicio</div>` +
  `<div><span style='color:${OK}'>●</span> Con contrato <b>`)} & FORMAT(COALESCE(pctCon,0),"0 %") & ${q(`</b></div><div><span style='color:${BAD}'>●</span> Sin contrato <b>`)} & FORMAT(1 - COALESCE(pctCon,0),"0 %") & ${q(`</b></div><div style='color:var(--mu)'>┄ Límite regional</div></div></div></div>`)}
`);

const METAL = {"Platinum":"background:linear-gradient(135deg,#f2f7ff 0%,#a9c1e2 45%,#e4edfb 60%,#7f9cc4 100%);color:#0f1f3a;border:1px solid #5f7fab","Gold":"background:linear-gradient(135deg,#fff1b8 0%,#e0b43c 45%,#ffe08a 60%,#b8860b 100%);color:#3a2800;border:1px solid #a87a10","Silver":"background:linear-gradient(135deg,#ffffff 0%,#c4c8cd 45%,#eceef0 60%,#9aa1a9 100%);color:#1f2937;border:1px solid #8b9198"};
const slaRow2 = (lbl, col) => q(`<tr style='border-bottom:1px solid ${B}'><td style='padding:5px 0;color:${M}'>${lbl}</td><td style='padding:5px 0;text-align:right'>`) + ` & LOOKUPVALUE(DimSLA[${col}], DimSLA[Nivel], nivel) & ` + q('</td></tr>');
const kv2 = (lbl, valE) => q(`<tr style='border-bottom:1px solid ${B}'><td style='padding:5px 0;color:${M}'>${lbl}</td><td style='padding:5px 0;text-align:right'>`) + ` & ${valE} & ` + q('</td></tr>');
add('HTML Panel SLA', `
VAR f = IF(HASONEVALUE(DimFaena[Faena]), VALUES(DimFaena[Faena]), IF(HASONEVALUE(Flota[Faena]), VALUES(Flota[Faena])))
VAR one = NOT ISBLANK(f)
VAR con = LOOKUPVALUE(ContratoFaena[ConContrato], ContratoFaena[Faena], f) = TRUE()
VAR nivel = LOOKUPVALUE(ContratoFaena[Nivel], ContratoFaena[Faena], f)
VAR vig = LOOKUPVALUE(ContratoFaena[VigenteHasta], ContratoFaena[Faena], f)
VAR cumpl = LOOKUPVALUE(ContratoFaena[CumplimientoSLAPct], ContratoFaena[Faena], f)
VAR nEq = CALCULATE(COUNTROWS(Flota), REMOVEFILTERS(Flota), Flota[Faena] = f) + 0
VAR cc = IF(cumpl >= 97, "${OK}", IF(cumpl >= 93, "${W}", "${BAD}"))
VAR nCon = COALESCE([Faenas Con Contrato], 0)
VAR nTot = COUNTROWS(ContratoFaena)
VAR plat = CALCULATE(COUNTROWS(ContratoFaena), ContratoFaena[Nivel] = "Platinum") + 0
VAR gold = CALCULATE(COUNTROWS(ContratoFaena), ContratoFaena[Nivel] = "Gold") + 0
VAR silv = CALCULATE(COUNTROWS(ContratoFaena), ContratoFaena[Nivel] = "Silver") + 0
VAR meses = DATEDIFF(TODAY(), vig, MONTH)
VAR head = ${q(`<div style='${FONT}height:100vh;box-sizing:border-box;padding:14px 16px;background:${P};border:1px solid ${B};border-radius:16px;color:${T};overflow:auto'>`)}
VAR resumen =
  ${q(`<div style='font-weight:800;font-size:13px'>▤ Contratos de servicio</div><div style='font-size:12.5px;line-height:1.6;color:${M};margin-top:8px'>`)}
  & nCon & " de " & nTot & ${q(` faenas tienen contrato de servicio. Selecciona una faena en el mapa para ver su contrato y sus SLA.</div><div style='margin-top:12px;font-size:12.5px;line-height:2'>`)}
  & ${q(`<div><span style='display:inline-block;width:11px;height:11px;border-radius:50%;vertical-align:-1px;margin-right:6px;background:linear-gradient(135deg,#f8fbff 0%,#c9d6e3 45%,#eef3f9 60%,#aebdcc 100%);border:1px solid #8a9bb0'></span>Platinum <b style='float:right;font-family:Consolas,monospace'>`)} & plat & ${q(`</b></div><div><span style='display:inline-block;width:11px;height:11px;border-radius:50%;vertical-align:-1px;margin-right:6px;background:linear-gradient(135deg,#fff1b8 0%,#e0b43c 45%,#ffe08a 60%,#b8860b 100%);border:1px solid #a87a10'></span>Gold <b style='float:right;font-family:Consolas,monospace'>`)} & gold & ${q(`</b></div><div><span style='display:inline-block;width:11px;height:11px;border-radius:50%;vertical-align:-1px;margin-right:6px;background:linear-gradient(135deg,#ffffff 0%,#c4c8cd 45%,#eceef0 60%,#9aa1a9 100%);border:1px solid #8b9198'></span>Silver <b style='float:right;font-family:Consolas,monospace'>`)} & silv & ${q(`</b></div></div>`)}
VAR sinContrato = ${q(`<div style='font-weight:800;font-size:13px'>▤ Contrato de servicio · `)} & f & ${q(`</div><div style='margin-top:10px'><span style='display:inline-block;padding:2px 10px;border-radius:999px;font-size:11px;font-weight:700;border:1px solid ${BAD};color:${BAD}'>Sin contrato de servicio</span></div><div style='margin-top:12px;font-size:12px;color:${M};line-height:1.5'>Esta faena no cuenta con SLA de respuesta ni stock de seguridad. Oportunidad comercial.</div>`)}
VAR detalle = ${q(`<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:6px'><div style='font-weight:800;font-size:13px'><span style='color:${OK}'>▤</span> Contrato de servicio · `)} & f & ${q(`</div><span style='padding:2px 12px;border-radius:999px;font-size:11px;font-weight:800;letter-spacing:.03em;box-shadow:inset 0 1px 0 rgba(255,255,255,.7);`)} & SWITCH(nivel, "Platinum", "${METAL.Platinum}", "Gold", "${METAL.Gold}", "${METAL.Silver}") & "'>" & nivel & ${q(`</span></div><table style='width:100%;border-collapse:collapse;font-size:11.5px;font-family:Consolas,monospace'>`)}
  & ${slaRow2('Respuesta a falla crítica', 'Respuesta')} & ${slaRow2('Resolución', 'Resolucion')} & ${slaRow2('Entrega de repuesto crítico', 'Entrega')} & ${slaRow2('Disponibilidad de repuestos críticos', 'Disponibilidad')} & ${slaRow2('Stock de seguridad en pañol', 'StockSeguridad')} & ${slaRow2('Visitas preventivas', 'Visitas')} & ${slaRow2('Soporte', 'Soporte')}
  & ${kv2('Vigencia', '"hasta " & FORMAT(vig, "mmm yyyy", "es-ES")')}
  & ${kv2('Cumplimiento SLA (12 meses)', `"<b style='color:" & cc & "'>" & cumpl & " %</b>"`)}
  & ${kv2('Equipos cubiertos', 'nEq')} & "</table>"
RETURN head & IF(NOT one, resumen, IF(con, detalle, sinContrato)) & "</div>"
`);

// ----- Ficha tecnica -----
add('HTML Ficha Equipo', `
VAR tag = MIN(Flota[Tag])
VAR modelo = CALCULATE(MAX(Flota[Modelo]), Flota[Tag] = tag)
VAR trv = CALCULATE(MAX(Flota[TRPct]), Flota[Tag] = tag)
VAR faena = CALCULATE(MAX(Flota[Faena]), Flota[Tag] = tag)
VAR pk = CALCULATE(MAX(Flota[Repuesto_Key]), Flota[Tag] = tag)
VAR sku = LOOKUPVALUE(DimRepuesto[SKU], DimRepuesto[Repuesto_Key], pk)
VAR comp = LOOKUPVALUE(DimRepuesto[Repuesto], DimRepuesto[Repuesto_Key], pk)
VAR vida = LOOKUPVALUE(DimRepuesto[VidaBaseDias], DimRepuesto[Repuesto_Key], pk)
VAR ltp = LOOKUPVALUE(DimRepuesto[LeadTimePanolDias], DimRepuesto[Repuesto_Key], pk)
VAR lts = LOOKUPVALUE(DimRepuesto[LeadTimeSantiagoDias], DimRepuesto[Repuesto_Key], pk)
VAR ltf = LOOKUPVALUE(DimRepuesto[LeadTimeFabricaDias], DimRepuesto[Repuesto_Key], pk)
VAR pan = LOOKUPVALUE(Bodega[StockPanol], Bodega[SKU], sku)
VAR san = LOOKUPVALUE(Bodega[StockSantiago], Bodega[SKU], sku)
VAR eqk = LOOKUPVALUE(DimModelo[Equipo_Key], DimModelo[Modelo], modelo)
VAR dsc = LOOKUPVALUE(DimEquipo[Descripcion], DimEquipo[Equipo_Key], eqk)
VAR d1 = LOOKUPVALUE(DimEquipo[Destacado1], DimEquipo[Equipo_Key], eqk)
VAR d2 = LOOKUPVALUE(DimEquipo[Destacado2], DimEquipo[Equipo_Key], eqk)
VAR d3 = LOOKUPVALUE(DimEquipo[Destacado3], DimEquipo[Equipo_Key], eqk)
VAR lnk = LOOKUPVALUE(DimEquipo[EnlaceTexto], DimEquipo[Equipo_Key], eqk)
VAR foto = LOOKUPVALUE(DimEquipo[Foto], DimEquipo[Equipo_Key], eqk)
VAR region = LOOKUPVALUE(DimFaena[Region], DimFaena[Faena], faena)
VAR mineral = LOOKUPVALUE(DimFaena[Mineral], DimFaena[Faena], faena)
VAR dias = ROUND(vida * trv / 100, 0)
VAR fecha = TODAY() + dias
VAR prio = IF(dias <= 30, "Urgente", IF(dias <= 90, "Próxima", "Programada"))
VAR pcol = IF(dias <= 30, "${BAD}", IF(dias <= 90, "${W}", "${OK}"))
VAR trc = IF(trv < 20, "${BAD}", IF(trv < 40, "${W}", "${OK}"))
VAR cl1 = ${q(`<div style='background:${BG};border:1px solid ${B};border-radius:8px;padding:6px 10px;min-height:52px;box-sizing:border-box'><div style='font-family:Segoe UI,Arial;font-size:10px;color:var(--mu);text-transform:uppercase'>`)}
VAR cl2 = ${q(`</div><div style='font-weight:800;font-size:12px;`)}
VAR cl3 = ${q(`</div></div>`)}
RETURN
${q(`<div style='${FONT}height:100vh;box-sizing:border-box;background:${P};border:1px solid ${B};border-radius:16px;padding:14px 18px 58px;color:${T};display:flex;flex-direction:column;gap:10px;overflow:hidden;position:relative'>` +
  `<div style='display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid ${B};padding-bottom:8px;height:36px;box-sizing:border-box;flex:none'><div style='font-size:12px;font-weight:800;letter-spacing:.05em;text-transform:uppercase'><span style='color:${C}'>◉</span> Ficha técnica &amp; detalles del equipo seleccionado</div>` +
  `<span style='font-family:Consolas,monospace;font-weight:800;font-size:12px;color:${C};background:color-mix(in srgb, ${C} 18%, transparent);border:1px solid color-mix(in srgb, ${C} 55%, transparent);border-radius:6px;padding:3px 10px'>`)} & tag & ${q(`</span></div><div style='display:flex;gap:18px;flex:1;min-height:0'>`)} &
${q(`<div style='width:330px;flex:none;background:${BG};border:1px solid ${B};border-radius:12px;padding:12px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;text-align:center;gap:10px'>` +
  `<div style='width:100%;height:170px;flex:none;border-radius:10px;background:${P};border:1px solid ${B};display:flex;align-items:center;justify-content:center;overflow:hidden;padding:6px;box-sizing:border-box'><img alt='' style='max-width:100%;max-height:100%;object-fit:contain;border-radius:8px;background:#ffffff;padding:4px' src='`)} & foto & ${q(`'/></div><div style='font-weight:800;font-size:13px'>`)} & modelo & " (" & tag & ")" & ${q(` <span style='display:inline-block;padding:1px 8px;border-radius:999px;font-size:10px;font-weight:800;border:1px solid `)} & trc & ${q(`;color:`)} & trc & ${q(`'>TR `)} & trv & ${q(`%</span></div><div style='font-family:Consolas,monospace;font-size:11px;color:${M}'>Faena `)} & faena & ${q(` • Región de `)} & region & ${q(`</div></div>`)} &
${q(`<div style='flex:1;min-width:0;display:flex;flex-direction:column;gap:8px;overflow:hidden'><div style='font-size:12px;color:var(--t2);line-height:1.5;height:66px;flex:none;overflow:hidden'>`)} & dsc & ${q(`</div><div style='display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:62px 62px;gap:8px;font-family:Consolas,monospace;flex:none'>`)} &
cl1 & "Componente actual" & cl2 & "color:${C}'>" & comp & cl3 &
cl1 & "Mín. vida base" & cl2 & "color:${OK}'>" & vida & " Días" & cl3 &
cl1 & "Procesamiento mineral" & cl2 & "color:${C}'>" & mineral & cl3 &
cl1 & "Pañol faena" & cl2 & "color:" & IF(pan > 0, "${OK}", "var(--mu)") & "'>" & pan & " un</div><div style='font-size:10px;color:${M}'>LT " & ltp & " d" & cl3 &
cl1 & "CD Santiago" & cl2 & "color:" & IF(san > 0, "${W}", "var(--mu)") & "'>" & san & " un</div><div style='font-size:10px;color:${M}'>LT " & lts & " d" & cl3 &
cl1 & "Planta FLS" & cl2 & "color:${C}'>Bajo pedido</div><div style='font-size:10px;color:${M}'>LT " & ltf & " d" & cl3 &
${q(`</div><div style='display:flex;justify-content:space-between;align-items:center;background:${BG};border:1px solid ${B};border-radius:10px;padding:0 140px 0 12px;height:38px;flex:none;font-size:12px'><span style='color:${M}'><span style='color:${C}'>▦</span> Mantención programada</span><span style='font-family:Consolas,monospace;font-weight:800'>`)} & FORMAT(fecha, "dd mmm yyyy", "es-ES") & ${q(` <span style='color:${M};font-weight:400'>(en `)} & dias & ${q(` d)</span> <span style='margin-left:6px;padding:1px 8px;border-radius:999px;font-size:10px;font-weight:800;border:1px solid `)} & pcol & ${q(`;color:`)} & pcol & ${q(`'>`)} & prio & ${q(`</span></span></div>`)} &
${q(`<div style='font-size:10px;font-weight:800;color:${M};text-transform:uppercase;letter-spacing:.04em'>Puntos destacados &amp; ventajas FLS:</div><ul style='margin:0;padding-left:18px;font-size:11.5px;line-height:1.55;color:var(--t2)'><li>`)} & d1 & "</li><li>" & d2 & "</li><li>" & d3 & ${q(`</li></ul><div style='font-size:11.5px;font-weight:700;color:${C}'>↗ `)} & lnk & ${q(`</div></div></div></div>`)}
`);

// ================= PAGINA 2 · BODEGA Y TRANSITO =================

add('SKU Sin Cobertura', `COUNTROWS(FILTER(Bodega, Bodega[StockPanol] = 0 && CALCULATE(COUNTROWS(Transito), Transito[Flujo] = "B") = 0))`, 'Bodega');

add('HTML KPIs Bodega', kpiRow([
  card('Stock pañol (un)', 'FORMAT(COALESCE([Stock Pañol],0),"#,0")', C),
  card('Stock CD Santiago (un)', 'FORMAT(COALESCE([Stock Santiago],0),"#,0")', C),
  card('SKU sin stock pañol', 'FORMAT(COALESCE([SKU Sin Stock Pañol],0),"#,0")', BAD),
  card('SKU sin stock Santiago', 'FORMAT(COALESCE([SKU Sin Stock Santiago],0),"#,0")', W),
  card('Unidades en tránsito', 'FORMAT(COALESCE([Unidades En Tránsito],0),"#,0")', OK),
  card('Órdenes atrasadas', 'FORMAT(COALESCE([Órdenes Atrasadas],0),"#,0")', BAD),
  card('SKU sin cobertura', 'FORMAT(COALESCE([SKU Sin Cobertura],0),"#,0")', BAD),
]));

add('HTML Inventario', `
VAR filas =
  CONCATENATEX(
    Bodega,
    VAR pan = Bodega[StockPanol]
    VAR san = Bodega[StockSantiago]
    VAR lvl = IF(pan = 0, "Sin stock", IF(pan <= 2, "Bajo", "OK"))
    VAR col = IF(pan = 0, "${BAD}", IF(pan <= 2, "${W}", "${OK}"))
    VAR pct = MIN(100, pan * 12)
    VAR inc = COALESCE(CALCULATE(SUM(Transito[Cantidad]), Transito[Etapa] IN {"t1", "t2"}), 0)
    RETURN ${row([
      tdE('Bodega[SKU]', `color:${C};font-family:Consolas,monospace;font-weight:700`),
      tdE('RELATED(DimRepuesto[Repuesto])'),
      tdE('RELATED(DimEquipo[Equipo])', `color:${M}`),
      tdE(bar('pct', 'col').replace(/ & pct & /g, ' & pct & ')),
      tdE('pan', 'font-family:Consolas,monospace;text-align:right;font-weight:700'),
      tdE(chip('lvl', 'col')),
      tdE('san', 'font-family:Consolas,monospace;text-align:right'),
      tdE('RELATED(DimRepuesto[LeadTimePanolDias]) & " / " & RELATED(DimRepuesto[LeadTimeSantiagoDias]) & " / " & RELATED(DimRepuesto[LeadTimeFabricaDias]) & " d"', `color:${M};font-family:Consolas,monospace;white-space:nowrap`),
      tdE('IF(inc > 0, "+" & inc & " un", "—")', `color:${OK};font-family:Consolas,monospace;text-align:right`),
    ])},
    "", Bodega[StockPanol], ASC, Bodega[SKU], ASC)
RETURN ${tableWrap(['SKU', 'Repuesto', 'Equipo', 'Nivel pañol', 'Pañol', 'Estado', 'CD Stgo', 'Lead time pañol/CD/fábrica', 'En camino'], "filas")}
`);

const stages = [
  ['planta', 'En planta FLS', 'Despacha en ', C],
  ['t1', 'En tránsito (→ CD Santiago)', '', OK],
  ['cd', 'En CD Santiago', 'Envío al pañol en ', W],
  ['t2', 'En tránsito (→ pañol faena)', '', OK],
];
const colDax = ([st, lab, pre, colr]) => `
  ${q(`<div style='flex:1;min-width:0;background:${P};border:1px solid ${B};border-radius:12px;padding:10px;overflow:auto'><div style='font-size:12px;font-weight:700;color:${colr};text-transform:uppercase;letter-spacing:.04em;margin-bottom:8px'>${lab} · `)}
  & COUNTROWS(FILTER(Transito, Transito[Etapa] = "${st}")) & ${q('</div>')} &
  CONCATENATEX(
    FILTER(Transito, Transito[Etapa] = "${st}"),
    VAR eta = Transito[ETADias]
    VAR late = eta < 0 && ${st === 't1' || st === 't2' ? 'TRUE()' : 'FALSE()'}
    VAR cuando = ${st === 'planta' || st === 'cd' ? `"${pre}" & Transito[DiasDespacho] & " d"` : `IF(eta < 0, "Atrasada " & -eta & " d", IF(eta = 0, "Llega hoy", "Llega en " & eta & " d"))`}
    VAR bc = IF(late, "${BAD}", "${B}")
    RETURN "<div style='border:1px solid " & bc & ";background:${BG};border-radius:10px;padding:8px 10px;margin-bottom:8px'>" &
      "<div style='display:flex;justify-content:space-between;font-family:Consolas,monospace;font-size:11px'><span style='color:${C};font-weight:700'>" & Transito[OC] & "</span><span style='background:${B};padding:0 6px;border-radius:4px'>" & Transito[Cantidad] & " un</span></div>" &
      "<div style='font-size:12px;font-weight:600;margin-top:4px;line-height:1.3'>" & LEFT(RELATED(DimRepuesto[Repuesto]), 44) & "</div>" &
      "<div style='font-size:10.5px;color:${M};font-family:Consolas,monospace'>" & Transito[SKU] & " · " & Transito[Via] & "</div>" &
      "<div style='font-size:11.5px;font-family:Consolas,monospace;margin-top:4px;color:" & IF(late, "${BAD}", "${T}") & "'>" & IF(late, "⚠ ", "") & cuando & "</div></div>",
    "", Transito[ETADias], ASC)
  & ${q('</div>')}`;
add('HTML Flujo Tránsito', `
${q(`<div style='${FONT}height:100vh;display:flex;gap:10px;box-sizing:border-box;color:${T}'>`)} &
${stages.map(colDax).join('\n& ')}
& ${q('</div>')}
`);

// ================= PAGINA 3 · AGENDA Y COBERTURA =================

const T0 = `ADDCOLUMNS(
  Flota,
  "dias", ROUND(RELATED(DimRepuesto[VidaBaseDias]) * Flota[TRPct] / 100, 0),
  "sku", RELATED(DimRepuesto[SKU]))`;
const T1 = `ADDCOLUMNS(
  ${T0},
  "pan", LOOKUPVALUE(Bodega[StockPanol], Bodega[SKU], [sku]),
  "san", LOOKUPVALUE(Bodega[StockSantiago], Bodega[SKU], [sku]),
  "ltsan", LOOKUPVALUE(DimRepuesto[LeadTimeSantiagoDias], DimRepuesto[SKU], [sku]),
  "ltfab", LOOKUPVALUE(DimRepuesto[LeadTimeFabricaDias], DimRepuesto[SKU], [sku]))`;
const COB = `VAR cob = IF([pan] > 0, "Pañol", IF([san] > 0, "CD Santiago", "Fábrica"))`;

add('HTML KPIs Cobertura', `
VAR t = ${T1}
VAR cPan = COUNTROWS(FILTER(t, [pan] > 0)) + 0
VAR cSan = COUNTROWS(FILTER(t, [pan] = 0 && [san] > 0)) + 0
VAR cFab = COUNTROWS(FILTER(t, [pan] = 0 && [san] = 0)) + 0
VAR vencido = COUNTROWS(FILTER(t, [pan] = 0 && [san] = 0 && [dias] - [ltfab] <= 0)) + 0
VAR prox30 = COUNTROWS(FILTER(t, [dias] <= 30))
VAR prox90 = COUNTROWS(FILTER(t, [dias] <= 90))
RETURN ${kpiRow([
  card('Cambios en 30 días', 'FORMAT(prox30,"#,0")', BAD),
  card('Cambios en 90 días', 'FORMAT(prox90,"#,0")', W),
  card('Cubiertos con stock pañol', 'FORMAT(cPan,"#,0")', OK),
  card('Cubiertos desde CD Santiago', 'FORMAT(cSan,"#,0")', C),
  card('Requieren pedido a fábrica', 'FORMAT(cFab,"#,0")', W),
  card('Pedido fuera de plazo', 'FORMAT(vencido,"#,0")', BAD),
])}
`);

add('HTML Agenda', `
VAR t = ${T1}
VAR filas =
  CONCATENATEX(
    t,
    VAR d = [dias]
    VAR fecha = TODAY() + d
    ${COB}
    VAR pedir = IF(cob = "Pañol", BLANK(), IF(cob = "CD Santiago", fecha - [ltsan], fecha - [ltfab]))
    VAR pri = IF(d <= 30, "Alta", IF(d <= 90, "Media", "Baja"))
    VAR pcol = IF(d <= 30, "${BAD}", IF(d <= 90, "${W}", "${OK}"))
    VAR ccol = IF(cob = "Pañol", "${OK}", IF(cob = "CD Santiago", "${C}", "${W}"))
    RETURN ${row([
      tdE('FORMAT(fecha, "dd-mm-yyyy")', 'font-family:Consolas,monospace;white-space:nowrap'),
      tdE('d & " d"', 'font-family:Consolas,monospace;text-align:right'),
      tdE('Flota[Tag]', `color:${C};font-family:Consolas,monospace;font-weight:700`),
      tdE('Flota[Faena]'),
      tdE('Flota[Modelo]', `color:${M}`),
      tdE('RELATED(DimRepuesto[Repuesto])'),
      tdE(chip('pri', 'pcol')),
      tdE(chip('cob', 'ccol')),
      tdE('IF(ISBLANK(pedir), "—", FORMAT(pedir, "dd-mm-yyyy"))', 'font-family:Consolas,monospace;white-space:nowrap;color:" & IF(NOT ISBLANK(pedir) && pedir <= TODAY(), "' + BAD + '", "' + T + '") & "'),
    ])},
    "", [dias], ASC, Flota[EquipoId], ASC)
RETURN ${tableWrap(['Fecha cambio', 'Días', 'Tag', 'Faena', 'Modelo', 'Parte a cambiar', 'Prioridad', 'Cobertura', 'Pedir antes del'], "filas")}
`);

add('HTML Mantenciones Por Mes', `
VAR t = ADDCOLUMNS(${T0}, "ym", FORMAT(TODAY() + ROUND(RELATED(DimRepuesto[VidaBaseDias]) * Flota[TRPct] / 100, 0), "yyyy-mm"), "horas", 6)
VAR g = GROUPBY(t, [ym], "n", SUMX(CURRENTGROUP(), 1))
VAR mx = MAXX(g, [n])
VAR filas =
  CONCATENATEX(
    g,
    VAR w = IF(mx = 0, 0, ROUND([n] / mx * 100, 1))
    RETURN "<div style='display:flex;align-items:center;gap:10px;margin-bottom:7px'><div style='width:64px;font-family:Consolas,monospace;font-size:12px;color:${M}'>" & [ym] &
      "</div><div style='flex:1;height:18px;background:${B};border-radius:5px;overflow:hidden'><div style='height:100%;width:" & ${fmtN('w')} & "%;background:${C}'></div></div><div style='width:28px;text-align:right;font-family:Consolas,monospace;font-weight:700'>" & [n] & "</div></div>",
    "", [ym], ASC)
RETURN ${q(`<div style='${FONT}height:100vh;overflow:auto;box-sizing:border-box;padding:16px;background:${P};border:1px solid ${B};border-radius:12px;color:${T}'><div style='font-size:12px;color:${M};text-transform:uppercase;letter-spacing:.05em;margin-bottom:14px'>Mantenciones estimadas por mes</div>`)} & filas & "</div>"
`);

add('HTML Esquema Equipo', `
VAR tag = MIN(Flota[Tag])
VAR modelo = CALCULATE(MAX(Flota[Modelo]), Flota[Tag] = tag)
VAR eqk = LOOKUPVALUE(DimModelo[Equipo_Key], DimModelo[Modelo], modelo)
VAR esq = LOOKUPVALUE(DimEquipo[Esquema], DimEquipo[Equipo_Key], eqk)
RETURN
${q(`<div style='${FONT}height:100vh;box-sizing:border-box;background:#0a1526;border:1px solid #1e3a8a;border-radius:10px;padding:4px'>` + require('./esquemas.js').ANIM_CSS)} & esq & "</div>"
`);

// ----- Caratula (pagina de portada) -----
{
  const art = require('./esquemas.js').genCover(ROOT + '/FLS - Flotación_v4.html');
  const chip = t => `<span style='display:inline-block;padding:6px 14px;border-radius:999px;font-size:12px;font-weight:700;color:var(--t);border:1px solid rgba(0,216,246,.35);background:rgba(5,11,26,.45);margin-right:8px'>${t}</span>`;
  add('HTML Carátula', q(`<div style='${FONT}position:relative;height:100vh;overflow:hidden;box-sizing:border-box;background:linear-gradient(180deg,#050b1a 0%,#16407a 100%)'>` + require('./esquemas.js').ANIM_CSS + art +
    `<div style='position:relative;padding:56px 56px 0 56px;max-width:1100px'>` +
    `<div style='display:flex;align-items:center;gap:12px;height:48px;margin-bottom:20px'><div style='width:48px;height:48px;border-radius:10px;background:#003366;color:#fff;font-weight:900;font-size:18px;display:flex;align-items:center;justify-content:center;letter-spacing:-.05em'>FLS</div><span style='font-size:14px;font-weight:700;letter-spacing:.25em;text-transform:uppercase;color:#00D8F6'>Flotación · Predict+</span></div>` +
    `<div style='font-size:64px;font-weight:800;line-height:67px;height:134px;color:#fff'>Del dato al pedido<br>a tiempo</div>` +
    `<div style='margin-top:16px;font-size:20px;line-height:28px;height:84px;max-width:700px;color:var(--t2)'>El repuesto justo, en el momento justo: base instalada, bodegas, simulador, gemelo digital y pronóstico en un solo recorrido.</div>` +
    `<div style='margin-top:28px;height:48px;display:flex;align-items:center'><span style='margin-left:260px;font-family:Consolas,monospace;font-size:11px;color:var(--t2)'>Prototipo con datos sintéticos</span></div>` +
    `</div></div>`));
}

add('HTML Estado Sistema', q(`<div style='${FONT}height:100vh;display:flex;align-items:center;justify-content:center;font-family:Consolas,monospace;font-size:11px;color:${M};white-space:nowrap'>Estado:&nbsp;<b style='color:${OK}'>Sistema Reiniciado</b></div>`));

// ================= TEMA CLARO / OSCURO =================
const DARK = { bg: '#020617', p: '#0f172a', b: '#1e293b', b2: '#334155', t: '#e2e8f0', t2: '#cbd5e1', m: '#94a3b8', mu: '#64748b', c: '#22d3ee', ok: '#34d399', w: '#fbbf24', bad: '#fb7185' };
const LIGHT = { bg: '#eef2f7', p: '#ffffff', b: '#cbd5e1', b2: '#94a3b8', t: '#0f172a', t2: '#334155', m: '#475569', mu: '#64748b', c: '#0e7490', ok: '#047857', w: '#b45309', bad: '#be123c' };
const cssVars = o => Object.entries(o).map(([k, v]) => `--${k}:${v}`).join(';');
const dropMeasure = n => { const i = measures.findIndex(m => m.name === n); if (i >= 0) measures.splice(i, 1); };

add('Tema Claro', `SELECTEDVALUE(Tema[Modo], "☾") = "☀"`, 'Tema');
add('Tema Vars', `IF([Tema Claro], "${cssVars(LIGHT)}", "${cssVars(DARK)}")`, 'Tema');
add('Tema Texto', `IF(COUNTROWS(Flota) > 0, IF([Tema Claro], "claro", "oscuro"))`, 'Tema');

// estilos de botones nativos: oscuro (d) / claro (l) -> medidas que devuelven el color segun el tema
const S = {
  tab: { key: 'tab', fill: '#0b1220', line: '#1e293b', color: '#94a3b8', lf: '#e2e8f0', ll: '#cbd5e1', lc: '#475569' },
  tabOn: { key: 'tabOn', fill: '#0e3a4a', line: '#22d3ee', color: '#e2e8f0', lf: '#cffafe', ll: '#0e7490', lc: '#0f172a' },
  util: { key: 'util', fill: '#0f172a', line: '#334155', color: '#e2e8f0', lf: '#ffffff', ll: '#cbd5e1', lc: '#0f172a' },
  amber: { key: 'amber', fill: '#3a2a0a', line: '#92660a', color: '#fbbf24', lf: '#fef3c7', ll: '#b45309', lc: '#92400e' },
  cyan: { key: 'cyan', fill: '#0b3340', line: '#0e7490', color: '#22d3ee', lf: '#cffafe', ll: '#0e7490', lc: '#0e7490' },
  blue: { key: 'blue', fill: '#0c2a55', line: '#1e4fa8', color: '#7dd3fc', lf: '#dbeafe', ll: '#2563eb', lc: '#1e40af' },
  primary: { key: 'primary', fill: '#0f3d7a', line: '#2563eb', color: '#e2e8f0', lf: '#1d4ed8', ll: '#1e40af', lc: '#ffffff' },
};
const HOVER = { tab: ['#1e293b', '#cbd5e1'], tabOn: ['#155e75', '#a5f3fc'], util: ['#1e293b', '#e2e8f0'], amber: ['#4a350c', '#fde68a'], cyan: ['#0e4a5c', '#a5f3fc'], blue: ['#123a7a', '#bfdbfe'], primary: ['#1d4ed8', '#2563eb'] };
for (const st of Object.values(S)) {
  add(`Btn ${st.key} Hover`, `IF([Tema Claro], "${HOVER[st.key][1]}", "${HOVER[st.key][0]}")`, 'Tema');
  add(`Btn ${st.key} Fill`, `IF([Tema Claro], "${st.lf}", "${st.fill}")`, 'Tema');
  add(`Btn ${st.key} Line`, `IF([Tema Claro], "${st.ll}", "${st.line}")`, 'Tema');
  add(`Btn ${st.key} Text`, `IF([Tema Claro], "${st.lc}", "${st.color}")`, 'Tema');
}

// boton de salto: se enciende cuando hay un equipo elegido
for (const p of ['Fill', 'Line', 'Text', 'Hover']) add('Btn go ' + p, `IF(HASONEVALUE(Flota[Tag]), [Btn primary ${p}], [Btn tab ${p}])`, 'Tema');
add('Btn Simular Texto', `IF(HASONEVALUE(Flota[Tag]), "↗ Simular " & VALUES(Flota[Tag]), "Elige un equipo")`, 'Tema');
add('Btn Simular SKU Texto', `IF(HASONEVALUE(Flota[Tag]), "↗ SIMULAR EN PREDICT+ · " & VALUES(Flota[Tag]) & " (TR " & SELECTEDVALUE(Flota[TRPct]) & "%)", "Elige un equipo de la lista para simular")`, 'Tema');
// equipo en seguimiento para la Agenda (solo con filas de Agenda, si no Power BI inventa combinaciones)
add('Tema Ag Equipo', `IF(COUNTROWS(Agenda) > 0, IF(HASONEVALUE(Flota[Tag]), VALUES(Flota[Tag]), "-"))`, 'Tema');

// estado del sistema centrado
dropMeasure('HTML Estado Sistema');
add('HTML Estado Sistema', q(`<div style='height:100vh;width:100%;display:flex;align-items:center;justify-content:center;font-family:Consolas,monospace;font-size:11px;color:var(--m);white-space:nowrap;background:var(--p);border:1px solid var(--b);border-radius:12px;box-sizing:border-box'>Estado:&nbsp;<b style='color:var(--ok)'>Sistema Activo</b></div>`));

// caratula en version oscura y clara
dropMeasure('HTML Carátula');
dropMeasure('HTML Carátula Base');
{
  const ES = require('./esquemas.js');
  const coverHtml = (light) => {
    const art = ES.genCover(ROOT + '/FLS - Flotación_v4.html', light);
    const k = light
      ? { sky1: '#9fd0f5', sky2: '#eaf5ff', title: '#0b2a55', sub: '#1e3a5f', kicker: '#0e7490', chip: '#0b2a55', chipb: 'rgba(14,116,144,.4)', chipbg: 'rgba(255,255,255,.6)' }
      : { sky1: '#050b1a', sky2: '#16407a', title: '#ffffff', sub: '#cbd5e1', kicker: '#00D8F6', chip: '#e2e8f0', chipb: 'rgba(0,216,246,.35)', chipbg: 'rgba(5,11,26,.45)' };
    const chip = t => `<span style='display:inline-block;padding:6px 14px;border-radius:999px;font-size:12px;font-weight:700;color:${k.chip};border:1px solid ${k.chipb};background:${k.chipbg};margin-right:8px'>${t}</span>`;
    return q(`<div style='${FONT}position:relative;width:1920px;height:1280px;overflow:hidden;box-sizing:border-box;background:linear-gradient(180deg,${k.sky1} 0%,${k.sky2} 100%)'>` + ES.ANIM_CSS + art +
      `<div style='position:relative;padding:56px 56px 0 56px;max-width:1100px'>` +
      `<div style='display:flex;align-items:center;gap:12px;height:48px;margin-bottom:20px'><div style='width:48px;height:48px;border-radius:10px;background:#003366;color:#fff;font-weight:900;font-size:18px;display:flex;align-items:center;justify-content:center;letter-spacing:-.05em'>FLS</div><span style='font-size:14px;font-weight:700;letter-spacing:.25em;text-transform:uppercase;color:${k.kicker}'>Flotación · Predict+</span></div>` +
      `<div style='font-size:64px;font-weight:800;line-height:67px;height:134px;color:${k.title}'>Del dato al pedido<br>a tiempo</div>` +
      `<div style='margin-top:16px;font-size:20px;line-height:28px;height:84px;max-width:700px;color:${k.sub}'>El repuesto justo, en el momento justo: base instalada, bodegas, simulador, gemelo digital y pronóstico en un solo recorrido.</div>` +
      `<div style='margin-top:28px;height:48px;display:flex;align-items:center'><span style='margin-left:296px;font-family:Consolas,monospace;font-size:11px;color:${k.sub}'>Prototipo con datos sintéticos</span></div>` +
      `<div style='margin-top:24px'>${['Base Instalada', 'Bodegas y Repuestos', 'Simulador', 'Gemelo Digital', 'Pronóstico'].map(chip).join('')}</div>` +
      `</div></div>`);
  };
  add('HTML Carátula Base', `IF([Tema Claro], ${coverHtml(true)}, ${coverHtml(false)})`);
}
// Trozos de la caratula que no tapan los botones.
// El visual HTML Content desplaza en vertical el contenido de visuales bajos (< ~150 px de alto):
// en un trozo de 54 px el contenido salia ~48 px corrido = (150-54)/2. Por eso NINGUN trozo que
// muestre el degradado o el dibujo mide menos de 150 px de alto; los trozos angostos (< 300 px de ancho)
// solo contienen degradado vertical, que no cambia en horizontal; y la unica franja baja
// (sobre los botones de tema) es un color liso, que no depende de ningun desplazamiento.
const COVER_BLOCK = []; // la caratula vuelve a ser un solo visual a pantalla completa (los botones van encima)
const COVER_RECTS = [{ x: 0, y: 0, w: 1920, h: 1280 }];
{ // comprobacion: los trozos + los botones cubren el lienzo exactamente una vez
  const cov = new Uint8Array(1920 * 1280);
  for (const r of [...COVER_RECTS, ...COVER_BLOCK]) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) cov[y * 1920 + x]++;
  if (cov.some(c => c !== 1)) throw new Error('COVER_RECTS no cubre el lienzo exactamente una vez');
  for (const r of COVER_RECTS) if (!r.solid && r.h < 150) throw new Error('trozo de caratula demasiado bajo: ' + JSON.stringify(r));
}
{
  const SKY = { d: ['#050b1a', '#16407a'], l: ['#9fd0f5', '#eaf5ff'] };
  const mix = ([a, b], t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const RESET = "<style>html,body{margin:0!important;padding:0!important;overflow:hidden!important}</style>";
  COVER_RECTS.forEach((r, i) => {
    const nm = 'HTML Carátula ' + (i + 1);
    if (r.solid) {
      const t = (r.y + r.h / 2) / 1280;
      const sol = c => q(`<style>html,body{margin:0!important;padding:0!important;overflow:hidden!important;background:${c}!important}</style><div style='width:100%;height:${r.h}px;min-height:100%;background:${c}'></div>`);
      add(nm, `IF([Tema Claro], ${sol(mix(SKY.l, t))}, ${sol(mix(SKY.d, t))})`);
    } else {
      add(nm, q(RESET + `<div style='position:relative;width:${r.w}px;height:${r.h}px;overflow:hidden'><div style='position:absolute;left:-${r.x}px;top:-${r.y}px;width:1920px;height:1280px'>`) + ' & [HTML Carátula Base] & ' + q('</div></div>'));
    }
  });
}


// ---- hojas provisionales ----
const HOJAS = [
  ['Simulador', 'Simulador Predict+', 'Simulación de desgaste y reposición', 'Aquí irá el simulador de vida remanente (TR): escenarios de abrasión y carga, stock en pañol y CD Santiago, y cuándo conviene pedir el repuesto.'],
  ['Gemelo', 'Gemelo Digital', 'Gemelo digital del equipo', 'Aquí irá el gemelo digital 3D del equipo seleccionado, con sus partes, variables reales frente al modelo y alertas.'],
  ['Sensores', 'Dashboard Sensores', 'Dashboard de sensores', 'Aquí irán las señales de los sensores del equipo (vibración, temperatura, presión) y su estado en el tiempo.'],
  ['Pronostico', 'Pronóstico', 'Pronóstico de vida remanente', 'Aquí irá el pronóstico probabilístico de vida remanente y de demanda de repuestos por faena y por equipo.'],
];
for (const [k, tab, ttl, txt] of HOJAS) {
  add('HTML Hoja ' + k, q(`<div style='${FONT}height:100vh;box-sizing:border-box;background:${P};border:1px solid ${B};border-radius:16px;color:${T};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:40px;gap:14px'><div style='font-size:13px;font-weight:800;letter-spacing:.2em;text-transform:uppercase;color:${C}'>${tab}</div><div style='font-size:34px;font-weight:800'>${ttl}</div><div style='font-size:16px;max-width:760px;line-height:1.6;color:${T2}'>${txt}</div><div style='margin-top:10px;padding:6px 16px;border-radius:999px;border:1px solid ${B};font-size:12px;font-weight:700;color:${MU}'>Hoja en construcción</div></div>`));
}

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
  `<div style='margin:12px 0;padding:10px 14px;border-radius:10px;border:1px solid color-mix(in srgb, ${C} 35%, transparent);background:color-mix(in srgb, ${C} 8%, transparent);font-size:12px;font-weight:700;color:${C};display:flex;justify-content:space-between;align-items:center'><span>Equipo: `)} & eqSel & ${q(` — repuestos del catálogo asociados`)} & ${q(`</span><span style='font-size:10.5px;padding:3px 10px;border-radius:8px;border:1px solid var(--b2);background:${B};color:${T}'>Ver todo el catálogo</span></div>` +
  `<div style='flex:1;min-height:0;overflow:auto;border:1px solid ${B};border-radius:12px'><table style='width:100%;border-collapse:collapse;font-size:12px'><thead><tr style='position:sticky;top:0;background:${P};border-bottom:1px solid ${B}'>` +
  ['Código Part Number', 'Nombre Repuesto / Componente', 'Equipo FLS Asociado', 'Pañol Local', 'CD Santiago', 'Lead Time Fábrica', 'Acción'].map(h => `<th style='text-align:left;padding:10px;font-size:11px;font-weight:700;color:${T}'>${h}</th>`).join('') + `</tr></thead><tbody>`)} & filas &
${q(`</tbody></table></div><div style='display:flex;justify-content:space-between;padding-top:12px;font-family:Consolas,monospace;font-size:11px;color:${M}'><span>Mostrando `)} & shown & ${q(' de ')} & total & ${q(` SKUs registrados</span><span>Nodos: Pañol Faena &amp; Central FLS Santiago</span></div></div>`)}
`);

// --- ficha logistica del SKU seleccionado ---
const infoRow = (lbl, valExpr, colorExpr) => q(`<div style='display:flex;justify-content:space-between;padding:3px 0;font-family:Consolas,monospace;font-size:12px'><span style='font-weight:700'>${lbl}</span><span style='font-weight:700;color:`) + ` & ${colorExpr} & ` + q(`'>`) + ` & ${valExpr} & ` + q('</span></div>');
const blkSku = (title) => q(`<div style='margin-bottom:10px;padding:10px 12px;border-radius:10px;border:1px solid ${B};background:${BG}'><div style='font-size:10px;font-weight:700;color:${M};text-transform:uppercase;margin-bottom:4px'>${title}</div>`);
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
VAR ordenes = CALCULATE(COUNTROWS(Transito), REMOVEFILTERS(Transito), Transito[SKU] = sku, Transito[Etapa] IN {"t1", "t2"}) + 0
VAR ordTxt = IF(ordenes = 0, "Sin órdenes en tránsito para este repuesto.", ordenes & " orden(es) en tránsito para este repuesto.")
RETURN
${q(`<div style='${FONT}height:100vh;box-sizing:border-box;background:${P};border:1px solid ${B};border-radius:16px;color:${T};display:flex;flex-direction:column;padding:16px 18px;overflow:hidden'>` +
  `<div style='display:flex;justify-content:space-between;align-items:center;padding-bottom:12px;border-bottom:1px solid ${B}'><span style='font-family:Consolas,monospace;font-size:11px;letter-spacing:.12em;color:${M}'>FICHA LOGÍSTICA SKU</span><span style='font-family:Consolas,monospace;display:none;font-weight:800;font-size:12px;color:${C};padding:3px 10px;border-radius:6px;border:1px solid color-mix(in srgb, ${C} 55%, transparent);background:color-mix(in srgb, ${C} 18%, transparent)'>`)} & sku & ${q(`</span></div><div style='padding:12px 0 6px;font-size:16px;font-weight:800'>`)} & sku & " · " & nom & ${q(`</div><div style='font-size:12px;color:${M};margin-bottom:12px'>Equipo: `)} & eq & ${q(`</div>`)} &
${blkSku('1. Pañol local (faena minera)')} & ${infoRow('Stock Físico:', 'pan & " Unidades"', 'IF(pan > 0, "' + OK + '", "' + MU + '")')} & ${infoRow('Lead Time Despacho:', 'ltp & " Días"', '"' + T + '"')} & "</div>" &
${blkSku('2. Centro de distribución Santiago')} & ${infoRow('Stock Físico:', 'san & " Unidades"', 'IF(san > 0, "' + W + '", "' + MU + '")')} & ${infoRow('Lead Time Transit:', 'lts & " Días"', '"' + T + '"')} & "</div>" &
${blkSku('3. Planta de manufactura FLS')} & ${infoRow('Modalidad:', '"Bajo Pedido (MTO)"', '"' + C + '"')} & ${infoRow('Lead Time Producción:', 'ltf & " Días"', '"' + T + '"')} & "</div>" &
${q(`<div style='margin-bottom:12px;padding:10px 12px;border-radius:10px;border:1px solid color-mix(in srgb, ${C} 35%, transparent);background:color-mix(in srgb, ${C} 8%, transparent)'><div style='font-size:10px;font-weight:700;color:${C};text-transform:uppercase;margin-bottom:4px'>Vida útil nominal de catálogo:</div><div style='display:flex;justify-content:space-between;font-family:Consolas,monospace;font-size:12px;font-weight:700'><span>Duración Base Teórica:</span><span>`)} & vida & ${q(` Días</span></div></div>`)} &
${q(`<div style='font-size:11px;color:${M}'>`)} & ordTxt & ${q(`</div></div>`)}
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
      "<div style='margin-top:8px;text-align:center;padding:4px;border-radius:8px;background:${B};border:1px solid var(--b2);font-size:11px;font-weight:700;color:${C}'>${btnTxt}</div></div>",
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
      IF(en > 0, "<div style='font-family:Consolas,monospace;font-size:10.5px;margin-top:6px;color:${OK}'>+" & en & " un en camino · " & IF(eta < 0, "atrasado", IF(eta = 0, "llega hoy", "llega en " & eta & " d")) & "</div>", "") & "</div>",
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
add('Tema Texto Inv', `IF(COUNTROWS(Bodega) > 0, IF([Tema Claro], "claro", "oscuro"))`, 'Tema');
add('Btn Flujo Texto', `"Flujo de abastecimiento  " & (COALESCE([Órdenes En Tránsito], 0))`, 'Tema');

// ================= PAGINA 3 · AGENDA DE MANTENCIONES =================
['HTML KPIs Cobertura', 'HTML Agenda', 'HTML Mantenciones Por Mes', 'HTML Agenda Cabecera', 'HTML KPIs Agenda', 'HTML Agenda Día'].forEach(dropMeasure);

add('Tema Texto Ag', `IF(COUNTROWS(Agenda) > 0, IF([Tema Claro], "claro", "oscuro"))`, 'Tema');
add('Tema Texto Sen', `IF(COUNTROWS(SenLectura) > 0, IF([Tema Claro], "claro", "oscuro"))`, 'Tema');
add('Tema Texto Pron', `IF(COUNTROWS(PronEquipo) > 0, IF([Tema Claro], "claro", "oscuro"))`, 'Tema');
// equipo en seguimiento (lo filtra el grupo de sincronizacion 'Equipo'); "-" si no hay
add('Tema Pron Equipo', `IF(COUNTROWS(PronEquipo) > 0, IF(HASONEVALUE(Flota[Tag]), VALUES(Flota[Tag]), "-"))`, 'Tema');
// sin REMOVEFILTERS cada fila ve solo los equipos de su faena y la primera podia no ser la del equipo seguido
add('Tema Sen Equipo', `IF(COUNTROWS(SenLectura) > 0, CALCULATE(IF(HASONEVALUE(Flota[Tag]), VALUES(Flota[Tag]), "-"), REMOVEFILTERS(DimFaena)))`, 'Tema');
// "tag|faena|TR|clave de equipo" del equipo en seguimiento; "-" si no hay. El visual del gemelo solo usa medidas.
add('Tema Gem Equipo', `IF(HASONEVALUE(Flota[Tag]),
    VAR k = LOOKUPVALUE(DimModelo[Equipo_Key], DimModelo[Modelo], SELECTEDVALUE(Flota[Modelo]))
    RETURN VALUES(Flota[Tag]) & "|" & SELECTEDVALUE(Flota[Faena]) & "|" & SELECTEDVALUE(Flota[TRPct]) & "|" & k, "-")`, 'Tema');
add('Tema Texto Gem', `IF([Tema Claro], "claro", "oscuro")`, 'Tema');
add('Tema Slicer Texto', `IF([Tema Claro], "#0f172a", "#ffffff")`, 'Tema');
add('Tema Slicer Fondo', `IF([Tema Claro], "#f1f5f9", "#020617")`, 'Tema');
// el IF es necesario: ALL(Agenda) tambien quita el filtro que llega desde Flota y la medida dejaba vivas todas las filas
add('Agenda Total', `IF(COUNTROWS(Agenda) > 0, CALCULATE(COUNTROWS(Agenda), ALL(Agenda)))`, 'Agenda');

const calIco = `<svg width='18' height='18' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg' style='vertical-align:-3px;margin-right:8px'><rect x='3' y='4' width='18' height='17' rx='2' fill='${C}'/><rect x='3' y='4' width='18' height='5' fill='${C}'/><g fill='${P}'><rect x='6' y='11' width='3' height='3'/><rect x='10.5' y='11' width='3' height='3'/><rect x='15' y='11' width='3' height='3'/><rect x='6' y='16' width='3' height='3'/><rect x='10.5' y='16' width='3' height='3'/></g></svg>`;
add('HTML Agenda Cabecera', q(`<div style='${FONT}height:100vh;box-sizing:border-box;padding:16px 18px;background:${P};border:1px solid ${B};border-radius:16px'>` +
  `<div style='font-size:16px;font-weight:800;color:${T}'>${calIco}Agenda de mantenciones</div>` +
  `<div style='font-size:12px;color:${MU};margin-top:6px;max-width:760px;line-height:1.35'>Fecha sugerida para cambiar el repuesto principal de cada equipo: se calcula con el pronóstico de vida remanente (escenario prudente, menos 5 días de margen) y se ajusta a día hábil. <span style='color:${W}'>Datos sintéticos.</span></div></div>`));

const kcard = (label, valExpr, colExpr, subExpr) =>
  q(`<div style='flex:1;min-width:0;background:${P};border:1px solid ${B};border-radius:12px;padding:10px 14px;${FONT}'><div style='font-size:10px;color:${M};text-transform:uppercase'>${label}</div><div style='font-size:26px;line-height:1.15;font-weight:800;font-family:Consolas,monospace;margin-top:2px;color:`) +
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
// equipo y repuesto simulados: cuando cambia, el visual devuelve el avance a 0
add('Tema Sim Equipo', `${SV}\nRETURN tag & "|" & sku`, 'Simulador');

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

// medidas que ya no se usan (mapa y tabla ahora son un visual propio)
dropMeasure('HTML Tabla Flota');
dropMeasure('HTML Mapa Faenas');

// todas las medidas HTML (salvo la caratula) reciben las variables CSS del tema
for (const m of measures) {
  if (m.name.startsWith('HTML ') && !m.name.startsWith('HTML Carátula')) {
    m.expr = m.expr.replace(/font-size:([\d.]+)px/g, (mm, n) => 'font-size:' + (Math.round(parseFloat(n) * 1.2 * 10) / 10) + 'px');
    m.expr = `"<style>html,body{margin:0!important;padding:0!important}</style><div style='" & [Tema Vars] & ";height:100vh'>" & (\n${m.expr.trim()}\n) & "</div>"`;
  }
}

// ---------- escribir medidas en TMDL ----------
let tmdl = fs.readFileSync(SM, 'utf8');
tmdl = tmdl.replace(/\tmeasure '?(HTML [^=\n]+?|Tema [^=\n]+?|Btn [^=\n]+?|SKU Sin Cobertura|Agenda Total)'? =[\s\S]*?(?=\n\tmeasure |\n\tcolumn )/g, ''); // idempotente
const block = measures.map(m => {
  const nm = /[^A-Za-z0-9_]/.test(m.name) ? `'${m.name}'` : m.name;
  const body = m.expr.trim().split('\n').map(l => '\t\t\t' + l).join('\n');
  const fmt = m.name === 'SKU Sin Cobertura' ? '\t\tformatString: #,0\n' : '';
  return `\tmeasure ${nm} = \`\`\`\n${body}\n\t\t\t\`\`\`\n${fmt}\t\tdisplayFolder: ${m.folder}\n\t\tlineageTag: ${crypto.randomUUID()}\n`;
}).join('\n');
tmdl = tmdl.replace('\n\tcolumn Id', '\n' + block + '\n\tcolumn Id');
fs.writeFileSync(SM, tmdl, 'utf8');

// ---------- paginas y visuales ----------
const id = () => crypto.randomBytes(10).toString('hex');
const SCHEMA_V = 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/visualContainer/2.15.0/schema.json';
const lit = v => ({ expr: { Literal: { Value: v } } });
const solid = hex => ({ solid: { color: lit(`'${hex}'`) } });
const none = { background: [{ properties: { show: lit('false') } }], visualHeader: [{ properties: { show: lit('false') } }], title: [{ properties: { show: lit('false') } }], border: [{ properties: { show: lit('false') } }] };

const htmlVisual = (measure, x, y, w, h, z) => ({
  $schema: SCHEMA_V, name: id(),
  position: { x, y, z, height: h, width: w, tabOrder: z },
  visual: {
    visualType: 'htmlContent443BE3AD55E043BF878BED274D3A6855',
    query: { queryState: { content: { projections: [{ field: { Measure: { Expression: { SourceRef: { Entity: '_Medidas' } }, Property: measure } }, queryRef: `_Medidas.${measure}`, nativeQueryRef: measure }] } } },
    objects: { compatibility: [{ properties: { legacyRendering: lit('false') } }] },
    visualContainerObjects: none,
    drillFilterOtherVisuals: true,
  },
});
const slicer = (table, col, label, x, y, w, z) => ({
  $schema: SCHEMA_V, name: id(),
  position: { x, y, z, height: 80, width: w, tabOrder: z },
  visual: {
    visualType: 'slicer',
    query: { queryState: { Values: { projections: [{ field: { Column: { Expression: { SourceRef: { Entity: table } }, Property: col } }, queryRef: `${table}.${col}`, nativeQueryRef: col, active: true }] } } },
    objects: {
      data: [{ properties: { mode: lit("'Dropdown'") } }],
      header: [{ properties: { show: lit('true'), text: lit(`'${label}'`), fontColor: solid(M) } }],
      items: [{ properties: { fontColor: solid(T), background: solid(P) } }],
    },
    visualContainerObjects: {
      background: [{ properties: { color: solid(P), transparency: lit('0D') } }],
      padding: [{ properties: { top: lit('8D'), bottom: lit('8D'), left: lit('8D'), right: lit('8D') } }],
    },
    drillFilterOtherVisuals: true,
  },
});

// selector de tema (Oscuro / Claro): segmentador sincronizado entre todas las paginas
const TEMA_SL = { cover: '7e1a0c3b5d9f2a4c6e10', p1: '7e1a0c3b5d9f2a4c6e11', p2: '7e1a0c3b5d9f2a4c6e12', p3: '7e1a0c3b5d9f2a4c6e13', simu: '7e1a0c3b5d9f2a4c6e14', gem: '7e1a0c3b5d9f2a4c6e15', sen: '7e1a0c3b5d9f2a4c6e16', pro: '7e1a0c3b5d9f2a4c6e17', det: '7e1a0c3b5d9f2a4c6e18' };
const slicerTema = (name, x, y, w, h, z) => ({
  $schema: SCHEMA_V, name,
  position: { x, y, z, height: h, width: w, tabOrder: z },
  isHidden: true,
  visual: {
    visualType: 'advancedSlicerVisual',
    syncGroup: { groupName: 'Tema', fieldChanges: true, filterChanges: true },
    query: { queryState: { Values: { projections: [{ field: { Column: { Expression: { SourceRef: { Entity: 'Tema' } }, Property: 'Modo' } }, queryRef: 'Tema.Modo', nativeQueryRef: 'Modo', active: true }] } } },
    objects: {},
    visualContainerObjects: {
      background: [{ properties: { show: lit('false') } }],
      border: [{ properties: { show: lit('false') } }],
      title: [{ properties: { show: lit('false') } }],
    },
    drillFilterOtherVisuals: true,
  },
});
const BM_CLARO = '8a1f3c5e7d9b2a4c6e04', BM_OSCURO = '8a1f3c5e7d9b2a4c6e05';
// botones sol (amarillo sobre celeste) y luna (blanco sobre negro) que aplican los marcadores de tema
const temaBtns = (x, y, z) => [
  btn('☀', x, y, 54, 44, z, { size: 12, radius: 22, bookmark: BM_CLARO, fill: '#bae6fd', color: '#f59e0b', line: '#38bdf8', hover: '#7dd3fc' }),
  btn('☾', x + 60, y, 54, 44, z + 1, { size: 12, radius: 22, bookmark: BM_OSCURO, fill: '#000000', color: '#ffffff', line: '#475569', hover: '#1e293b' }),
];

const pageJson = (name, display, h) => ({
  $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/page/2.1.0/schema.json',
  name, displayName: display, displayOption: 'FitToWidth', height: h || PAGE_H, width: PAGE_W,
  objects: {
    background: [{ properties: { color: solid('#1e293b'), transparency: lit('0D') } }],
    outspace: [{ properties: { color: solid('#1e293b'), transparency: lit('0D') } }],
  },
});

const st = (selId, props) => ({ properties: props, selector: { id: selId } });
const withName = (v, name) => { v.name = name; return v; };
const TAG_ID = id();
const PAGE_W = 1920, PAGE_H = 1280;
const PG = { p1: '341cf7f7d564616a8fc2', p2: '2996dd1df0a09850594e', p3: '899193a2f9252c499e35', cover: '0c1f5e7a9b3d2e4f6a81', simu: 'a1b2c3d4e5f60718293a', gem: 'a1b2c3d4e5f60718293b', sen: 'a1b2c3d4e5f60718293c', pro: 'a1b2c3d4e5f60718293d', det: 'a1b2c3d4e5f60718293e' };

// boton nativo (actionButton) redondeado con borde
const BM = '8a1f3c5e7d9b2a4c6e01';
const MAPA_ID = '6b2d0a4c8e1f3a5b7c91', TABLA_ID = '6b2d0a4c8e1f3a5b7c92';
const btn = (label, x, y, w, h, z, o = {}) => {
  const fill = o.fill || '#0f172a', color = o.color || '#cbd5e1', size = Math.round((o.size || 10) * 1.2 * 10) / 10, line = o.line || '#334155', rad = o.radius || 14;
  // color dependiente del tema: medida que devuelve el hex (formato condicional por valor de campo)
  const mcol = (prop) => ({ solid: { color: { expr: { Measure: { Expression: { SourceRef: { Entity: '_Medidas' } }, Property: prop } } } } });
  const cFill = o.key ? mcol(`Btn ${o.key} Fill`) : solid(fill);
  const cLine = o.key ? mcol(`Btn ${o.key} Line`) : solid(line);
  const cText = o.key ? mcol(`Btn ${o.key} Text`) : solid(color);
  const cHover = o.key ? mcol(`Btn ${o.key} Hover`) : solid(o.hover || fill);
  const vco = {
    background: [{ properties: { show: lit('false') } }],
    border: [{ properties: { show: lit('false') } }],
  };
  if (o.page) vco.visualLink = [{ properties: { show: lit('true'), type: lit("'PageNavigation'"), navigationSection: lit(`'${o.page}'`), tooltip: lit(`'${label}'`) } }];
  else if (o.bookmark) vco.visualLink = [{ properties: { show: lit('true'), type: lit("'Bookmark'"), bookmark: lit(`'${o.bookmark}'`), tooltip: lit(`'${label}'`) } }];
  else if (o.action) vco.visualLink = [{ properties: { show: lit('true'), type: lit(`'${o.action}'`), tooltip: lit(`'${label}'`) } }];
  return {
    $schema: SCHEMA_V, name: id(),
    position: { x, y, z, height: h, width: w, tabOrder: z },
    visual: {
      visualType: 'actionButton',
      objects: {
        text: [{ properties: { show: lit('true') } },
          st('default', { text: o.textMeasure ? { expr: { Measure: { Expression: { SourceRef: { Entity: '_Medidas' } }, Property: o.textMeasure } } } : lit(`'${label}'`), fontSize: lit(`${size}D`), fontColor: cText, horizontalAlignment: lit("'center'"), ...(o.bold ? { bold: lit('true') } : {}) }),
          st('hover', { fontColor: cText, ...(o.bold ? { bold: lit('true') } : {}) })],
        icon: [{ properties: { show: lit('false') } }],
        fill: [{ properties: { show: lit('true') } }, st('default', { fillColor: cFill }), st('hover', { fillColor: cHover })],
        outline: [{ properties: { show: lit('true') } }, st('default', { lineColor: cLine, weight: lit('1D') }), st('hover', { lineColor: cLine, weight: lit('1D') })],
        shape: [{ properties: { tileShape: lit("'rectangleRounded'"), roundEdge: lit(`${rad}L`) } }, st('default', { tileShape: lit("'rectangleRounded'") })],
      },
      visualContainerObjects: vco,
      drillFilterOtherVisuals: true,
    },
    howCreated: 'InsertVisualButton',
  };
};

// barra superior comun: fila 1 = titulo + estado + tema + caratula; fila 2 = pestañas
// hoja: pagina donde va (si no es una pestaña, como el detalle 3D, se marca la pestaña 'active')
const padd = (v, top, bottom, left = 16, right = 16) => { v.visual.visualContainerObjects = { ...v.visual.visualContainerObjects, padding: [{ properties: { top: lit(top + 'D'), bottom: lit(bottom + 'D'), left: lit(left + 'D'), right: lit(right + 'D') } }] }; return v; };
const topBar = (active, hoja = active) => {
  const tabs = [
    ['🏭 Base Instalada Chile  100', PG.p1], ['📦 Bodegas y Repuestos  29', PG.p2], ['📈 Simulador Predict+', PG.simu],
    ['🧊 Gemelo Digital', PG.gem], ['📡 Dashboard Sensores', PG.sen], ['📊 Pronóstico', PG.pro], ['📅 Agenda mantenciones  100', PG.p3],
  ];
  const vs = [padd(htmlVisual('HTML Título Flota', 10.5, 4, 636, 76, 1), 8, 0)];
  const R = PAGE_W - 20;
  const widths = tabs.map(([label]) => Math.round(label.length * 7.4 + 34) + (label.includes('Dashboard') ? 24 : 0));
  const total = widths.reduce((a, b) => a + b, 0) + 6 * (tabs.length - 1);
  let x = R - total, z = 20;            // pestañas alineadas a la derecha (borde final = 1900)
  tabs.forEach(([label, page], i) => {
    vs.push(btn(label, x, 84, widths[i], 42, z++, { page, size: 9, radius: 20, bold: true, ...(page === active ? S.tabOn : S.tab) }));
    x += widths[i] + 6;
  });
  vs.push(btn('🖼 Carátula', R - 110, 16, 110, 42, z++, { page: PG.cover, size: 9, radius: 20, bold: true, ...S.util }));
  const pk = Object.keys(PG).find(k => PG[k] === hoja);
  vs.push(slicerTema(TEMA_SL[pk], R - 110 - 8 - 114, 14, 114, 44, z++));
  vs.push(...temaBtns(R - 110 - 8 - 114, 15, z)); z += 2;
  vs.push(padd(htmlVisual('HTML Estado Sistema', R - 110 - 8 - 114 - 8 - 230, 16, 230, 42, z++), 4, 4));
  return vs;
};

const ESQ_OVER = '5a1c0e9b7d3f2a4c6b80', BTN_ESQ = '5a1c0e9b7d3f2a4c6b81', BTN_FOTO = '5a1c0e9b7d3f2a4c6b82';
const BM_ESQ = '8a1f3c5e7d9b2a4c6e02', BM_FOTO = '8a1f3c5e7d9b2a4c6e03';
const sg = v => { v.visual.syncGroup = { groupName: 'Mant', fieldChanges: true, filterChanges: true }; return v; };
const CV_GUID = 'flotaInteractiva96CF46AD9F2A491C8DF074BEE36EFC3A';
const CV_FIELDS = { tag: ['Flota', 'Tag'], modelo: ['Flota', 'Modelo'], componente: ['DimRepuesto', 'Repuesto'], faena: ['DimFaena', 'Faena'], region: ['DimFaena', 'Region'], mineral: ['DimFaena', 'Mineral'], estado: ['Flota', 'Estado'], tr: ['Flota', 'TRPct'], mapaX: ['DimFaena', 'MapaX'], mapaY: ['DimFaena', 'MapaY'], mapaLado: ['DimFaena', 'MapaLado'], mapaEtiquetaY: ['DimFaena', 'MapaEtiquetaY'], contrato: ['ContratoFaena', 'ConContrato'], tema: ['_Medidas', 'Tema Texto', 'M'] };
const CV_FIELDS_INV = { sku: ['Bodega', 'SKU'], repuesto: ['DimRepuesto', 'Repuesto'], equipo: ['DimEquipo', 'Equipo'], stockPanol: ['Bodega', 'StockPanol'], stockCD: ['Bodega', 'StockSantiago'], ltPanol: ['DimRepuesto', 'LeadTimePanolDias'], ltCD: ['DimRepuesto', 'LeadTimeSantiagoDias'], ltFab: ['DimRepuesto', 'LeadTimeFabricaDias'], tema: ['_Medidas', 'Tema Texto Inv', 'M'] };
// campos del visual propio en la pagina Agenda
const CV_FIELDS_AG = { agId: ['Agenda', 'AgendaId'], tag: ['Agenda', 'Tag'], modelo: ['Agenda', 'Modelo'], componente: ['Agenda', 'Parte'], faena: ['Agenda', 'Faena'], estado: ['Agenda', 'Prioridad'], tr: ['Agenda', 'TRPct'], fecha: ['Agenda', 'Fecha'], pedir: ['Agenda', 'PedirAntes'], dias: ['Agenda', 'Dias'], dur: ['Agenda', 'DuracionH'], nodo: ['Agenda', 'Nodo'], atrasado: ['Agenda', 'PedidoAtrasado'], mesIdx: ['Agenda', 'MesIdx'], total: ['_Medidas', 'Agenda Total', 'M'], tema: ['_Medidas', 'Tema Texto Ag', 'M'], seg: ['_Medidas', 'Tema Ag Equipo', 'M'] };
const CV_FIELDS_FIL = { faena: ['Agenda', 'Faena'], modelo: ['Agenda', 'Modelo'], estado: ['Agenda', 'Prioridad'], tema: ['_Medidas', 'Tema Texto Ag', 'M'] };
const CV_FIELDS_BUS = { tema: ['_Medidas', 'Tema Texto', 'M'] };
const P3 = { kpi: '4b2e1d0c9a8f7e6d5c30', cal: '4b2e1d0c9a8f7e6d5c31', dia: '4b2e1d0c9a8f7e6d5c32', mes: '4b2e1d0c9a8f7e6d5c33', prog: '4b2e1d0c9a8f7e6d5c34', bus: '4b2e1d0c9a8f7e6d5c35', exp: '4b2e1d0c9a8f7e6d5c36' };
const CV_FIELDS_SIM = { equipo: ['DimEquipo', 'Equipo'], repuesto: ['DimRepuesto', 'RepuestoBase'], tema: ['_Medidas', 'Tema Texto', 'M'] };
const CV_FIELDS_SIMP = { seg: ['_Medidas', 'Tema Sim Equipo', 'M'], total: ['_Medidas', 'Tema Sim Span', 'M'], tema: ['_Medidas', 'Tema Texto', 'M'] };
const CV_FIELDS_TEMA = { tema: ['_Medidas', 'Tema Texto', 'M'] };
const CV_FIELDS_PRON = {
  snId: ['PronEquipo', 'EquipoId'], tag: ['PronEquipo', 'Tag'], faena: ['PronEquipo', 'Faena'], componente: ['PronEquipo', 'Repuesto'], sku: ['PronEquipo', 'SKU'], tr: ['PronEquipo', 'TRPct'], dias: ['PronEquipo', 'VidaBaseDias'],
  ltPanol: ['PronEquipo', 'LtPanol'], ltCD: ['PronEquipo', 'LtSantiago'], ltFab: ['PronEquipo', 'LtFabrica'], stockPanol: ['PronEquipo', 'StockPanol'], stockCD: ['PronEquipo', 'StockSantiago'],
  tema: ['_Medidas', 'Tema Texto Pron', 'M'], seg: ['_Medidas', 'Tema Pron Equipo', 'M'] };
const BDET = { x: 1722, y: 467, w: 152, h: 34 };
const CV_FIELDS_GEM = { seg: ['_Medidas', 'Tema Gem Equipo', 'M'], tema: ['_Medidas', 'Tema Texto Gem', 'M'] };
const CV_FIELDS_SEN = {
  snId: ['SenEquipo', 'EquipoId'], tag: ['SenEquipo', 'Tag'], modelo: ['SenEquipo', 'Modelo'], faena: ['SenEquipo', 'Faena'], region: ['SenEquipo', 'Region'],
  componente: ['SenEquipo', 'Componente'], mineral: ['SenEquipo', 'Mineral'], estado: ['SenEquipo', 'EstadoBase'], tr: ['SenEquipo', 'TRPct'],
  mapaX: ['DimFaena', 'MapaX'], mapaY: ['DimFaena', 'MapaY'], mapaLado: ['DimFaena', 'MapaLado'], mapaEtiquetaY: ['DimFaena', 'MapaEtiquetaY'],
  snEq: ['SenEquipo', 'DatosEquipo'], snLec: ['SenLectura', 'DatosSensor'],
  tema: ['_Medidas', 'Tema Texto Sen', 'M'], seg: ['_Medidas', 'Tema Sen Equipo', 'M'] };
const checkNat = FLD => { const n = Object.values(FLD).map(([, c]) => c); const d = n.filter((c, i) => n.indexOf(c) !== i); if (d.length) throw new Error('nativeQueryRef duplicado en customV: ' + [...new Set(d)].join(', ')); return FLD; };
const customV = (modo, x, y, w, h, z, FLD0 = CV_FIELDS, FLD = checkNat(FLD0)) => ({
  $schema: SCHEMA_V, name: id(),
  position: { x, y, z, height: h, width: w, tabOrder: z },
  visual: {
    visualType: CV_GUID,
    query: { queryState: Object.fromEntries(Object.entries(FLD).map(([r, [t, c, kind]]) => [r, { projections: [{ field: { [kind === 'M' ? 'Measure' : 'Column']: { Expression: { SourceRef: { Entity: t } }, Property: c } }, queryRef: t + '.' + c, nativeQueryRef: c }] }])) },
    objects: { vista: [{ properties: { modo: lit("'" + modo + "'") } }] },
    visualContainerObjects: { background: [{ properties: { show: lit('false') } }], border: [{ properties: { show: lit('false') } }], title: [{ properties: { show: lit('false') } }] },
    drillFilterOtherVisuals: true,
  },
});

// geometria de la ficha tecnica (alturas fijas para que los botones calcen)
const FT = 730;                    // y superior de la ficha (pagina 1)
const FX = 584, FW = 1316, FH = 540;
const LEFT_W = 330;                // ancho de la tarjeta izquierda
const COLX = FX + 18 + LEFT_W + 18; // x donde empieza la columna derecha
const BODY = FT + 14 + 36 + 10;    // y donde empieza el cuerpo

// ids fijos de la pagina Bodega (los usan los marcadores de vista)
const P2 = { kpiA: '9c1d0e2f4a6b8c0d1e20', invA: '9c1d0e2f4a6b8c0d1e21', fluA: '9c1d0e2f4a6b8c0d1e22', invPanel: '9c1d0e2f4a6b8c0d1e23', ficha: '9c1d0e2f4a6b8c0d1e24',
  invB: '9c1d0e2f4a6b8c0d1e25', fluB: '9c1d0e2f4a6b8c0d1e26', kpiB: '9c1d0e2f4a6b8c0d1e27', flow: '9c1d0e2f4a6b8c0d1e28', solo: '9c1d0e2f4a6b8c0d1e29', nueva: '9c1d0e2f4a6b8c0d1e2a',
  eqB: '9c1d0e2f4a6b8c0d1e2d' };
const BM_VINV = '8a1f3c5e7d9b2a4c6e06', BM_VFLU = '8a1f3c5e7d9b2a4c6e07';
const P2_GA = [P2.invA, P2.fluA, P2.invPanel, P2.ficha];
const P2_GB = [P2.invB, P2.fluB, P2.kpiB, P2.flow, P2.solo, P2.nueva, P2.eqB];

const layouts = [
  { name: PG.cover, display: 'Carátula', visuals: () => [
    ...COVER_RECTS.map((r, i) => htmlVisual('HTML Carátula ' + (i + 1), r.x, r.y, r.w, r.h, 1)),
    btn('Comenzar el recorrido  →', 56, 386, 280, 54, 10, { size: 11, radius: 16, page: PG.p1, ...S.primary }),
    slicerTema(TEMA_SL.cover, PAGE_W - 150, 18, 114, 44, 11),
    ...temaBtns(PAGE_W - 150, 19, 12),
  ] },
  { name: PG.p1, display: 'Base Instalada Chile',
    interactions: (ids) => ['kpi', 'mapa', 'sla'].map(k => ({ source: ids.tabla, target: ids[k], type: 'NoFilter' })),
    visuals: () => {
      const kpi = htmlVisual('HTML KPIs Flota', FX, 130, FW, 110, 5);
      const tabla = withName(customV('tabla', FX, 250, FW, 470, 6), TABLA_ID);
      const mapa = withName(customV('mapa', 10, 176, 560, 654, 7), MAPA_ID);
      const sla = htmlVisual('HTML Panel SLA', 10, 840, 560, 430, 8);
      const ficha = htmlVisual('HTML Ficha Equipo', FX, FT, FW, FH, 9);
      const esqOver = withName(htmlVisual('HTML Esquema Equipo', FX + 18 + 13, BODY + 13, LEFT_W - 26, 170, 50), ESQ_OVER);
      esqOver.isHidden = true;
      const esqX = FX + 18 + LEFT_W - 12 - 116, esqY = BODY + 17;
      const btnEsq = withName(btn('Ver esquema', esqX, esqY, 116, 30, 51, { size: 9, radius: 14, bookmark: BM_ESQ, ...S.util }), BTN_ESQ);
      const btnFoto = withName(btn('Ver foto', esqX, esqY, 116, 30, 52, { size: 9, radius: 14, bookmark: BM_FOTO, ...S.util }), BTN_FOTO);
      btnFoto.isHidden = true;
      const BY = FT + FH - 52;   // fila de botones inferior
      const vs = [
        ...topBar(PG.p1),
        kpi, tabla, mapa, sla, ficha, esqOver, btnEsq, btnFoto,
        btn('Ver Todas', 10 + 560 - 130, 132, 130, 36, 40, { size: 9, radius: 15, bookmark: BM, ...S.util }),
        btn('Volver a la lista', FX + 640, FT + 18, 150, 30, 41, { size: 9, radius: 14, bookmark: BM, ...S.cyan }),
        btn('Ver en agenda', FX + FW - 18 - 12 - 124, BODY + 134 + 62 + 8 + 62 + 8 + 4, 124, 30, 43, { size: 9, radius: 14, page: PG.p3, ...S.cyan }),
        btn('Ver pronóstico', COLX, BY, 158, 42, 44, { size: 10, radius: 16, page: PG.pro, ...S.cyan }),
        btn('Ver gemelo digital', COLX + 166, BY, 184, 42, 45, { size: 10, radius: 16, page: PG.gem, ...S.amber }),
        btn('Ver repuestos en Bodega', COLX + 358, BY, 236, 42, 46, { size: 10, radius: 16, page: PG.p2, ...S.blue }),
        btn('Simular Desgaste en Predict+', COLX + 602, BY, 274, 42, 47, { size: 10, radius: 16, page: PG.simu, ...S.primary }),
      ];
      layouts[1]._ids = { kpi: kpi.name, tabla: tabla.name, mapa: mapa.name, sla: sla.name };
      return vs;
    } },
  { name: PG.p2, display: 'Bodegas y Repuestos',
    // seleccionar un SKU solo cambia la ficha logistica; los totales y el flujo no se tocan
    interactions: () => [P2.kpiA, P2.kpiB, P2.flow, P2.eqB].map(t => ({ source: P2.invPanel, target: t, type: 'NoFilter' })),
    visuals: () => {
      const hid = v => { v.isHidden = true; return v; };
      const o = { size: 9, radius: 20 };
      // filtro de equipo del flujo, sin titulo: va dentro del encabezado del panel
      const bare = (table, col, x, y, w, z, group) => {
        const v = slicer(table, col, '', x, y, w, z);
        v.position.height = 40;
        v.visual.objects.header = [{ properties: { show: lit('false') } }];
        v.visual.visualContainerObjects.padding = [{ properties: { top: lit('2D'), bottom: lit('2D'), left: lit('4D'), right: lit('4D') } }];
        if (group) v.visual.syncGroup = { groupName: group, fieldChanges: true, filterChanges: true };
        return v;
      };
      const HYB = 460 + 14;          // fila del encabezado del panel de flujo
      return [
        ...topBar(PG.p2),
        withName(htmlVisual('HTML KPIs Bodega', 10, 130, 1900, 120, 2), P2.kpiA),
        // sub-pestañas (vista A: inventario activo / vista B: flujo activo)
        withName(btn('Inventario consolidado', 10, 272, 230, 42, 20, { ...o, ...S.tabOn }), P2.invA),
        withName(btn('Flujo de abastecimiento', 248, 272, 290, 42, 21, { ...o, bookmark: BM_VFLU, textMeasure: 'Btn Flujo Texto', ...S.tab }), P2.fluA),
        withName(hid(btn('Inventario consolidado', 10, 272, 230, 42, 22, { ...o, bookmark: BM_VINV, ...S.tab })), P2.invB),
        withName(hid(btn('Flujo de abastecimiento', 248, 272, 290, 42, 23, { ...o, textMeasure: 'Btn Flujo Texto', ...S.tabOn })), P2.fluB),
        // vista A: tabla de inventario (visual propio, con busqueda y filtros dentro) + ficha logistica
        withName(customV('inventario', 10, 330, 1250, 940, 3, CV_FIELDS_INV), P2.invPanel),
        withName(htmlVisual('HTML Ficha SKU', 1270, 330, 640, 940, 4), P2.ficha),
        // vista B: kpis de flujo + flujo (oculta por defecto)
        withName(hid(htmlVisual('HTML KPIs Flujo', 10, 330, 1900, 120, 5)), P2.kpiB),
        withName(hid(htmlVisual('HTML Flujo Tránsito', 10, 460, 1900, 810, 6)), P2.flow),
        withName(hid(bare('DimEquipo', 'Equipo', 1324, HYB, 190, 28)), P2.eqB),
        withName(hid(btn('Solo atrasadas', 1524, HYB, 190, 40, 29, { ...o, ...S.amber })), P2.solo),
        withName(hid(btn('Nueva muestra', 1722, HYB, 170, 40, 30, { ...o, ...S.util })), P2.nueva),
      ];
    } },
  { name: PG.simu, display: 'Simulador Predict+',
    visuals: () => {
      const mcol = p => ({ solid: { color: { expr: { Measure: { Expression: { SourceRef: { Entity: '_Medidas' } }, Property: p } } } } });
      // segmentador sin titulo (desplegable o fichas), con colores segun el tema
      const sl = (table, col, x, y, w, h, z, mode, o = {}) => {
        const v = slicer(table, col, '', x, y, w, z);
        v.position.height = h;
        if (mode !== 'Tile') v.visual.objects.data = [{ properties: { mode: lit(`'${mode}'`) } }];
        if (mode !== 'Tile') v.visual.objects.header = [{ properties: { show: lit('false') } }];
        if (mode !== 'Tile') v.visual.objects.selection = [{ properties: { singleSelect: lit('true'), selectAllCheckboxEnabled: lit('false') } }];
        if (mode === 'Tile') {
          v.visual.visualType = 'advancedSlicerVisual';
          v.visual.query.queryState.Values.projections[0].active = true;
          const mc = k => mcol(k);
          v.visual.objects = {
            fill: [{ properties: { show: lit('true') } }, st('default', { fillColor: mc('Btn tab Fill') }), st('hover', { fillColor: mc('Btn tab Hover') }), st('selected', { fillColor: mc('Btn tabOn Fill') })],
            outline: [{ properties: { show: lit('true') } }, st('default', { lineColor: mc('Btn tab Line'), weight: lit('1D') }), st('selected', { lineColor: mc('Btn tabOn Line'), weight: lit('1D') })],
            text: [{ properties: { show: lit('true') } }, st('default', { fontColor: mc('Btn tab Text'), fontSize: lit('11D') }), st('selected', { fontColor: mc('Btn tabOn Text'), fontSize: lit('11D') })],
          };
        } else {
          v.visual.objects.items = [{ properties: { fontColor: mcol('Tema Slicer Texto'), background: mcol('Tema Slicer Fondo') } }];
        }
        v.visual.visualContainerObjects.background = [{ properties: { show: lit('false') } }];
        v.visual.visualContainerObjects.padding = [{ properties: { top: lit('2D'), bottom: lit('2D'), left: lit('4D'), right: lit('4D') } }];
        return v;
      };
      return [
        ...topBar(PG.simu),
        customV('simctl', 10, 130, 1900, 66, 30, CV_FIELDS_SIM),
        htmlVisual('HTML Sim Fórmula', 10, 206, 1260, 150, 3),
        htmlVisual('HTML Sim Curva', 10, 366, 1260, 500, 4),
        htmlVisual('HTML Sim Parámetros', 10, 876, 1260, 190, 5),
        htmlVisual('HTML Sim Avance', 10, 1076, 1260, 96, 6),
        (() => { const v = customV('simall', 24, 972, 1232, 188, 35, CV_FIELDS_SIMP); v.visual.visualContainerObjects.visualHeader = [{ properties: { show: lit('false') } }]; return v; })(),
        htmlVisual('HTML Sim Inventario', 1248, 206, 662, 330, 7),
        htmlVisual('HTML Sim Decisión', 1248, 546, 662, 300, 8),
        htmlVisual('HTML Sim Bitácora', 1248, 856, 662, 406, 9),
      ];
    } },
  { name: PG.sen, display: 'Dashboard Sensores',
    visuals: () => [
      ...topBar(PG.sen),
      (() => { const v = customV('sensores', 10, 130, 1900, 1140, 3, CV_FIELDS_SEN); v.visual.visualContainerObjects.visualHeader = [{ properties: { show: lit('false') } }]; return v; })(),
      // el hueco de la cabecera del visual (x 1809.8, y 138.2, 88 x 26.4) lo ocupa este boton nativo: vuelve a la hoja anterior
      // saltos sobre la franja inferior del visual, bajo el panel del equipo
      btn('Ver en Gemelo digital', 1494, 1214, 194, 34, 41, { size: 9, radius: 10, bold: true, page: PG.gem, key: 'go' }),
      btn('Ver en Base instalada', 1694, 1214, 190, 34, 42, { size: 9, radius: 10, bold: true, page: PG.p1, key: 'go' }),
      btn('Cerrar ✕', 1794, 152, 88, 27, 40, { action: 'Back', size: 8.5, radius: 9, bold: true, fill: '#003366', color: '#ffffff', line: '#0e6a82', hover: '#0b5aa8' }),
    ] },
  { name: PG.pro, display: 'Pronóstico', height: 3070,
    visuals: () => {
      const v = customV('pronostico', 10, 130, 1900, 2930, 3, CV_FIELDS_PRON);
      v.visual.visualContainerObjects.visualHeader = [{ properties: { show: lit('false') } }];
      return [...topBar(PG.pro), v];
    } },
  { name: PG.gem, display: 'Gemelo Digital', height: 3775,
    visuals: () => {
      const v = customV('gemelo', 10, 130, 1900, 3635, 3, CV_FIELDS_GEM);
      v.visual.visualType = 'gemeloDigital4C1D7A90E2B84F6FA35D0C9B71E8F246'; delete v.visual.objects;
      v.visual.visualContainerObjects.visualHeader = [{ properties: { show: lit('false') } }];
      // el hueco lo deja el visual en la fila "Vista"
      return [...topBar(PG.gem), v, btn('Detalle Modelo 3D', BDET.x, BDET.y, BDET.w, BDET.h, 40, { size: 8.5, radius: 10, bold: true, page: PG.det, ...S.cyan })];
    } },
  { name: PG.det, display: 'Detalle Modelo 3D', height: 1040, oculta: true,
    visuals: () => {
      const v = padd(customV('detalle', 26, 136, 1874, 894, 3, CV_FIELDS_GEM), 0, 0, 0, 0);
      v.visual.visualType = 'gemeloDigital4C1D7A90E2B84F6FA35D0C9B71E8F246';
      v.visual.visualContainerObjects.visualHeader = [{ properties: { show: lit('false') } }];
      return [...topBar(PG.gem, PG.det), v, btn('Cerrar ✕', 1780, 147, 108, 38, 40, { size: 9, radius: 10, bold: true, page: PG.gem, ...S.primary })];
    } },
  ...HOJAS.filter(h => !['Simulador', 'Sensores', 'Pronostico', 'Gemelo'].includes(h[0])).map(([k, tab]) => {
    const key = { Simulador: 'simu', Gemelo: 'gem', Sensores: 'sen', Pronostico: 'pro' }[k];
    return { name: PG[key], display: tab, visuals: () => [
      ...topBar(PG[key]),
      htmlVisual('HTML Hoja ' + k, 10, 130, 1900, 1140, 2),
    ] };
  }),
  { name: PG.p3, display: 'Agenda mantenciones', height: 1980,
    // los totales no cambian al elegir un dia, un mes o una fila; solo se mueve el panel del dia
    interactions: () => [
      ...[P3.kpi, P3.mes, P3.prog, P3.exp].map(t => ({ source: P3.cal, target: t, type: 'NoFilter' })),
      ...[P3.kpi, P3.mes, P3.cal, P3.exp].map(t => ({ source: P3.prog, target: t, type: 'NoFilter' })),
      ...[P3.kpi, P3.prog, P3.exp].map(t => ({ source: P3.mes, target: t, type: 'NoFilter' })),
    ],
    visuals: () => {
      const bare = (table, col, x, y, w, z) => {
        const v = slicer(table, col, '', x, y, w, z);
        v.position.height = 44;
        v.visual.objects.header = [{ properties: { show: lit('false') } }];
        const mcol = p => ({ solid: { color: { expr: { Measure: { Expression: { SourceRef: { Entity: '_Medidas' } }, Property: p } } } } });
        v.visual.objects.items = [{ properties: { fontColor: mcol('Tema Slicer Texto'), background: mcol('Tema Slicer Fondo') } }];
        v.visual.visualContainerObjects.background = [{ properties: { show: lit('false') } }];
        v.visual.visualContainerObjects.padding = [{ properties: { top: lit('2D'), bottom: lit('2D'), left: lit('4D'), right: lit('4D') } }];
        return v;
      };
      const o = { size: 9, radius: 20 };
      return [
        ...topBar(PG.p3),
        // cabecera: titulo + filtros
        htmlVisual('HTML Agenda Cabecera', 10, 130, 1900, 162, 2),
        (() => { const v = withName(padd(customV('agexp', 1434, 146, 444, 42, 12, CV_FIELDS_AG), 0, 0, 0, 0), P3.exp); v.visual.visualContainerObjects.visualHeader = [{ properties: { show: lit('false') } }]; return v; })(),
        withName(padd(customV('filtros', 42, 234, 1180, 44, 14, CV_FIELDS_FIL), 0, 0, 0, 0), P3.bus),
        // kpis
        withName(htmlVisual('HTML KPIs Agenda', 10, 302, 1900, 118, 3), P3.kpi),
        // calendario + panel del dia
        withName(sg(padd(customV('calendario', 10, 430, 1290, 720, 4, CV_FIELDS_AG), 0, 0, 16, 0)), P3.cal),
        withName(padd(customV('dia', 1310, 430, 584, 720, 5, CV_FIELDS_AG), 0, 0, 0, 0), P3.dia),
        // saltos sobre la franja inferior del panel del dia
        ...[['☰ Ver equipo', PG.p1], ['↗ Simular', PG.simu], ['▤ Bodega', PG.p2], ['∿ Pronóstico', PG.pro]].map(([t, pg], i) => btn(t, 1326 + i * 139, 1102, 131, 34, 50 + i, { size: 9, radius: 10, bold: true, page: pg, key: 'go' })),
        // carga por mes y programa
        withName(sg(customV('meses', 10, 1160, 1900, 210, 6, CV_FIELDS_AG)), P3.mes),
        withName(sg(customV('programa', 10, 1380, 1900, 580, 7, CV_FIELDS_AG)), P3.prog),
      ];
    } },
];

// PAGINAS PROTEGIDAS: el usuario las termino a mano en Desktop (formas transparentes, ajustes). El generador NO las reescribe.
const PROTECTED = new Set([PG.cover, PG.p1, PG.p2]);
for (const L of layouts) if (!PROTECTED.has(L.name)) fs.rmSync(path.join(PAGES, L.name, 'visuals'), { recursive: true, force: true });
for (const L of layouts) {
  if (PROTECTED.has(L.name)) { console.log('pagina protegida (no se reescribe):', L.display); continue; }
  const dir = path.join(PAGES, L.name);
  fs.mkdirSync(path.join(dir, 'visuals'), { recursive: true });
  const vis = L.visuals();
  // margenes(): el tema del informe agrega 14+16 px en vertical y recorta las tarjetas; en estas hojas se dejan solo los laterales
  if ([PG.simu, PG.p3].includes(L.name)) for (const v of vis) if (v.position.y >= 125 && v.visual && v.visual.visualType !== 'actionButton' && !(v.visual.visualContainerObjects || {}).padding) padd(v, 0, 0);
  const pj = pageJson(L.name, L.display, L.height);
  if (L.oculta) pj.visibility = 'HiddenInViewMode';
  // Los visuales HTML (incluido el fondo de pagina) no deben filtrar ni atenuar a los demas al recibir un clic
  const htmlIds = vis.filter(v => v.visual && String(v.visual.visualType).startsWith('htmlContent')).map(v => v.name);
  const quiet = [];
  for (const h of htmlIds) for (const v of vis) if (v.name !== h) quiet.push({ source: h, target: v.name, type: 'NoFilter' });
  pj.visualInteractions = [...(L.interactions ? L.interactions(L._ids) : []), ...quiet];
  fs.writeFileSync(path.join(dir, 'page.json'), JSON.stringify(pj, null, 2), 'utf8');
  for (const v of vis) {
    const vd = path.join(dir, 'visuals', v.name);
    fs.mkdirSync(vd, { recursive: true });
    fs.writeFileSync(path.join(vd, 'visual.json'), JSON.stringify(v, null, 2), 'utf8');
  }
}
{
  const PJ = path.join(PAGES, 'pages.json');
  let active = PG.cover;
  if (fs.existsSync(PJ)) { try { active = JSON.parse(fs.readFileSync(PJ, 'utf8')).activePageName || active; } catch (e) { /* se usa la caratula */ } }
  const order = [PG.cover, PG.p1, PG.p2, PG.simu, PG.gem, PG.det, PG.sen, PG.pro, PG.p3];
  fs.writeFileSync(PJ, JSON.stringify({
    $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/pagesMetadata/1.1.0/schema.json',
    pageOrder: order, activePageName: active,
  }, null, 2), 'utf8');
}

// ---------- DimEquipo con textos de la ficha tecnica ----------
const _L = fs.readFileSync(ROOT + '/FLS - Flotación_v4.html', 'utf8').split('\n');
const _s = _L.findIndex(l => l.includes('const FLS_DETAILS'));
let _e = _s; while (_L[_e] !== '        };') _e++;
const DET = new Function(_L.slice(_s, _e + 1).join('\n') + '\nreturn FLS_DETAILS;')();
const EQ = require('./tables.json').DimEquipo.rows; // [key, nombre]
const mq = s => '"' + String(s).replace(/"/g, '""') + '"';
const ESQ = require('./esquemas.js')(ROOT + '/FLS - Flotación_v4.html');
const FOTOS = require('./esquemas.js').genFotos(ROOT + '/FLS - Flotación_v4.html');
const eqRows = EQ.map(([k, n]) => { const d = DET[k]; return `{${mq(k)}, ${mq(n)}, ${mq(d.desc)}, ${mq(d.features[0])}, ${mq(d.features[1])}, ${mq(d.features[2])}, ${mq(d.linkText)}, ${mq(ESQ[k] || ESQ.wemco_ii)}, ${mq(FOTOS[k] || FOTOS.wemco_ii)}}`; }).join(', ');
const eqM = `let Origen = #table( type table [Equipo_Key = text, Equipo = text, Descripcion = text, Destacado1 = text, Destacado2 = text, Destacado3 = text, EnlaceTexto = text, Esquema = text, Foto = text], { ${eqRows} } ) in Origen`;
const EQF = ROOT + '/FLS-Flotacion.SemanticModel/definition/tables/DimEquipo.tmdl';
let eq = fs.readFileSync(EQF, 'utf8');
{
  const newCols = ['Descripcion', 'Destacado1', 'Destacado2', 'Destacado3', 'EnlaceTexto', 'Esquema', 'Foto'].filter(c => !eq.includes('column ' + c));
  if (newCols.length) {
    const cols = newCols.map(c => `\tcolumn ${c}\n\t\tdataType: string\n\t\tlineageTag: ${crypto.randomUUID()}\n\t\tsourceColumn: ${c}\n`).join('\n');
    eq = eq.replace('\n\tpartition DimEquipo', '\n' + cols + '\n\tpartition DimEquipo');
  }
}
eq = eq.replace(/source = let Origen[^\n]*/, 'source = ' + eqM);
fs.writeFileSync(EQF, eq, 'utf8');
// ---------- bookmark "Vista inicial" (limpia filtros y selecciones de la pagina 1) ----------
const BMD = path.join(ROOT, 'FLS-Flotacion.Report/definition/bookmarks');
fs.mkdirSync(BMD, { recursive: true });
fs.writeFileSync(path.join(BMD, 'bookmarks.json'), JSON.stringify({
  $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/bookmarksMetadata/1.0.0/schema.json',
  items: [{ name: BM }, { name: BM_ESQ }, { name: BM_FOTO }, { name: BM_CLARO }, { name: BM_OSCURO }, { name: BM_VINV }, { name: BM_VFLU }],
}, null, 2), 'utf8');
// marcadores para alternar entre la foto y el esquema del equipo (solo cambian visibilidad)
const vis = (hidden) => ({ singleVisual: hidden ? { display: { mode: 'hidden' } } : {} });
const toggleBm = (name, label, showEsq) => fs.writeFileSync(path.join(BMD, name + '.bookmark.json'), JSON.stringify({
  $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/bookmark/2.1.0/schema.json',
  displayName: label, name,
  options: { targetVisualNames: [ESQ_OVER, BTN_ESQ, BTN_FOTO], suppressData: true, suppressDisplay: false, suppressActiveSection: true, applyOnlyToTargetVisuals: false },
  explorationState: { version: '1.3', activeSection: PG.p1, sections: { [PG.p1]: { visualContainers: {
    [ESQ_OVER]: vis(!showEsq), [BTN_ESQ]: vis(showEsq), [BTN_FOTO]: vis(!showEsq),
  } } } },
}, null, 2), 'utf8');
toggleBm(BM_ESQ, 'Ver esquema', true);
toggleBm(BM_FOTO, 'Ver foto', false);
const temaFilter = (icon) => ({ Version: 2, From: [{ Name: 't', Entity: 'Tema', Type: 0 }], Where: [{ Condition: { In: { Expressions: [{ Column: { Expression: { SourceRef: { Source: 't' } }, Property: 'Modo' } }], Values: [[{ Literal: { Value: "'" + icon + "'" } }]] } } }] });
const temaBm = (name, label, icon) => fs.writeFileSync(path.join(BMD, name + '.bookmark.json'), JSON.stringify({
  $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/bookmark/2.1.0/schema.json',
  displayName: label, name,
  options: { targetVisualNames: [], suppressData: false, suppressDisplay: true, suppressActiveSection: true, applyOnlyToTargetVisuals: false },
  explorationState: { version: '1.3', activeSection: PG.p1, sections: Object.fromEntries(['cover', 'p1', 'p2', 'simu', 'gem', 'det', 'sen', 'pro', 'p3'].map(k => [PG[k], { visualContainers: { [TEMA_SL[k]]: { singleVisual: { visualType: 'advancedSlicerVisual', objects: { merge: { general: [{ properties: { filter: { filter: temaFilter(icon) } } }] } } } } } }])) },
}, null, 2), 'utf8');
temaBm(BM_CLARO, 'Tema claro', '☀');
temaBm(BM_OSCURO, 'Tema oscuro', '☾');
const BP = require('./botones_paginas.js'), P2_NEW = [BP.ID.eqSku, BP.ID.simP2];
const vistaBm = (name, label, showA) => fs.writeFileSync(path.join(BMD, name + '.bookmark.json'), JSON.stringify({
  $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/bookmark/2.1.0/schema.json',
  displayName: label, name,
  options: { targetVisualNames: [...P2_GA, ...P2_NEW, ...P2_GB], suppressData: true, suppressDisplay: false, suppressActiveSection: true, applyOnlyToTargetVisuals: false },
  explorationState: { version: '1.3', activeSection: PG.p2, sections: { [PG.p2]: { visualContainers: Object.fromEntries([
    ...[...P2_GA, ...P2_NEW].map(id => [id, vis(!showA)]), ...P2_GB.map(id => [id, vis(showA)]),
  ]) } } },
}, null, 2), 'utf8');
vistaBm(BM_VINV, 'Vista inventario', true);
vistaBm(BM_VFLU, 'Vista flujo', false);
fs.writeFileSync(path.join(BMD, BM + '.bookmark.json'), JSON.stringify({
  $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/bookmark/2.1.0/schema.json',
  displayName: 'Vista inicial', name: BM,
  options: { targetVisualNames: [MAPA_ID, TABLA_ID], suppressData: false, suppressDisplay: true, suppressActiveSection: true, applyOnlyToTargetVisuals: true },
  explorationState: { version: '1.3', activeSection: PG.p1, sections: { [PG.p1]: { visualContainers: { [MAPA_ID]: { singleVisual: {} }, [TABLA_ID]: { singleVisual: {} } } } } },
}, null, 2), 'utf8');
// ---------- tabla del selector de tema ----------
{
  const TF = ROOT + '/FLS-Flotacion.SemanticModel/definition/tables/Tema.tmdl';
  {
    fs.writeFileSync(TF, `table Tema\n\tlineageTag: ${crypto.randomUUID()}\n\n\tcolumn Modo\n\t\tdataType: string\n\t\tlineageTag: ${crypto.randomUUID()}\n\t\tsummarizeBy: none\n\t\tsourceColumn: [Modo]\n\n\tpartition Tema = calculated\n\t\tmode: import\n\t\tsource = DATATABLE("Modo", STRING, {{"☾"}, {"☀"}})\n`, 'utf8');
  }
  const MF = ROOT + '/FLS-Flotacion.SemanticModel/definition/model.tmdl';
  let mt = fs.readFileSync(MF, 'utf8');
  if (!/ref table Tema\b/.test(mt)) {
    mt = mt.replace('ref table _Medidas', 'ref table _Medidas\nref table Tema');
    fs.writeFileSync(MF, mt, 'utf8');
  }
}
console.log('medidas:', measures.length, 'paginas:', layouts.map(l => l.name).join(','), 'eq:', Object.keys(DET).length);

// seguimiento de equipo entre hojas (tambien toca lo minimo en las paginas protegidas)
BP(btn, customV);
require('./patch27_seguimiento.js');
