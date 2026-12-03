/* eslint-disable */
// @ts-nocheck
// GENERADO por tools/gen_gemelo.js desde "FLS - Flotación_v4.html". No editar a mano.
import * as THREE from "./three_lib";
import { TWF } from "./datos3d";
import { setH, azar, fechaCsv } from "./util";
import { XLSX } from "./xlsx";
const HTML = "    \n<section class=\"bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-wrap items-start justify-between gap-3\">\n<div class=\"min-w-0\">\n<h2 class=\"text-base font-extrabold text-slate-100 flex items-center gap-2\">🧊 Gemelo digital · <span id=\"tw-title\">Celda de flotación autoaspirada WEMCO II</span></h2>\n<div class=\"flex items-center gap-2 mt-2\"><label for=\"tw-eq\" class=\"text-[11px] text-slate-400 font-bold uppercase\">Equipo:</label><select id=\"tw-eq\" class=\"bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-lg p-1.5 font-bold\"></select></div>\n<p class=\"text-xs text-slate-400 mt-1\">Activo real y gemelo digital lado a lado, y abajo la diferencia entre ambos. <span id=\"tw-scale-note\" class=\"text-cyan-400 font-mono\"></span></p>\n<p id=\"tw-context\" class=\"hidden text-[11px] font-mono text-amber-400 mt-1\"></p>\n</div>\n</section>\n<section class=\"bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-4\">\n<h3 class=\"text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2\">🎚️ Condiciones de operación <span class=\"text-[10px] text-slate-500 font-mono normal-case\">(se aplican al real y al gemelo)</span></h3>\n<div id=\"tw-ctl\" class=\"grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4\"></div>\n<div class=\"flex flex-wrap items-center gap-2\">\n<button id=\"tw-pp\" data-act=\"twTogglePause\" data-arg=\"\" class=\"px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 border bg-[#003366] hover:bg-[#002244] text-white border-cyan-500/40\">⏸ Pausar</button>\n<button id=\"tw-btn-chg\" data-act=\"twChangeImpellers\" data-arg=\"\" class=\"px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 border bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700\">Cambiar impulsores</button>\n<button data-act=\"twReset\" data-arg=\"\" class=\"px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 border bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700\">Reiniciar</button>\n<div class=\"ml-auto flex items-center gap-1 text-[10px] text-slate-400 font-mono\">Vista:\n<button id=\"tw-mode-schema\" data-act=\"twSetMode\" data-arg=\"schema\" class=\"px-2 py-1 rounded-lg border text-[11px] font-bold\">Esquema animado</button>\n<button id=\"tw-mode-3d\" data-act=\"twSetMode\" data-arg=\"3d\" class=\"px-2 py-1 rounded-lg border text-[11px] font-bold\">Modelo 3D</button>\n<button id=\"tw-mode-detail\" data-act=\"twOpenDetail\" data-arg=\"\" class=\"px-2 py-1 rounded-lg border text-[11px] font-bold bg-slate-800 text-cyan-300 border-cyan-500/40 hover:bg-slate-700\">Detalle Modelo 3D</button>\n</div>\n</div>\n</section>\n<section id=\"tw-pair\" class=\"grid grid-cols-1 xl:grid-cols-2 gap-6 w-full\"></section>\n<section class=\"bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-4\">\n<h3 class=\"text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2\">⚖️ Diferencia: real − gemelo <span class=\"px-2 py-0.5 rounded-full text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 normal-case font-mono\">detección de anomalías</span></h3>\n<div class=\"overflow-x-auto border border-slate-800 rounded-xl\">\n<table class=\"w-full text-left text-xs font-mono\">\n<thead class=\"bg-slate-950 text-slate-400 uppercase text-[10px]\"><tr><th class=\"p-2.5\">Variable</th><th class=\"p-2.5 text-right\">Real</th><th class=\"p-2.5 text-right\">Gemelo</th><th class=\"p-2.5 text-right\">Δ</th><th class=\"p-2.5 text-right\">Δ %</th><th class=\"p-2.5 text-center\">Estado</th></tr></thead>\n<tbody id=\"tw-dtb\" class=\"divide-y divide-slate-800\"></tbody>\n</table>\n</div>\n<div class=\"grid grid-cols-1 lg:grid-cols-2 gap-4\">\n<div class=\"bg-slate-950 border border-slate-800 rounded-xl p-3\"><h4 id=\"tw-h0\" class=\"text-xs font-bold text-slate-200 flex justify-between\"></h4><svg viewBox=\"0 0 340 160\" id=\"tw-c0\" class=\"w-full\"></svg></div>\n<div class=\"bg-slate-950 border border-slate-800 rounded-xl p-3\"><h4 id=\"tw-h1\" class=\"text-xs font-bold text-slate-200 flex justify-between\"></h4><svg viewBox=\"0 0 340 160\" id=\"tw-c1\" class=\"w-full\"></svg></div>\n</div>\n<ul id=\"tw-diag\" class=\"space-y-2 text-xs\"></ul>\n</section>\n<section class=\"bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-4\">\n<h3 class=\"text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2\">📡 Datos reales de sensores <span class=\"px-2 py-0.5 rounded-full text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 normal-case font-mono\">análisis de historial</span></h3>\n<p class=\"text-xs text-slate-400\">Carga un historial de potencia y vibración (CSV) para comparar lo medido con lo que el gemelo espera para cada nivel de potencia, y estimar cuándo se alcanzaría el umbral de alarma.</p>\n<div class=\"grid grid-cols-1 md:grid-cols-2 gap-4\">\n<div><label class=\"text-[11px] text-slate-400 flex justify-between mb-1\"><span class=\"tt\" data-t=\"&lt;b&gt;Periodo de referencia&lt;/b&gt;&lt;span class=&quot;fm&quot;&gt;primer % del historial = comportamiento sano&lt;/span&gt;Con ese tramo inicial se aprende cuánta vibración corresponde a cada nivel de potencia.\">Periodo de referencia (% inicial)</span><output id=\"tw-sref-o\" class=\"font-mono text-cyan-400\">25 %</output></label><input id=\"tw-sref\" type=\"range\" min=\"10\" max=\"60\" step=\"5\" value=\"25\" class=\"w-full accent-cyan-500\"></div>\n<div><label class=\"text-[11px] text-slate-400 flex justify-between mb-1\"><span class=\"tt\" data-t=\"&lt;b&gt;Umbral de alarma&lt;/b&gt;&lt;span class=&quot;fm&quot;&gt;días = (umbral − vibración hoy) ÷ tendencia diaria&lt;/span&gt;Vibración a partir de la cual se considera crítico; con la pendiente reciente se estima cuándo se alcanzaría.\">Umbral de alarma de vibración</span><output id=\"tw-sal-o\" class=\"font-mono text-cyan-400\">5,0 mm/s</output></label><input id=\"tw-sal\" type=\"range\" min=\"2\" max=\"8\" step=\"0.5\" value=\"5\" class=\"w-full accent-cyan-500\"></div>\n</div>\n<div class=\"flex flex-wrap items-center gap-2\">\n<button id=\"tw-sload\" class=\"px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 border bg-[#003366] hover:bg-[#002244] text-white border-cyan-500/40\">📄 Cargar archivo CSV</button>\n<button id=\"tw-sdemo\" class=\"px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 border bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700\">🧪 Usar datos de ejemplo</button>\n<button id=\"tw-stpl\" class=\"px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 border bg-slate-800 hover:bg-slate-700 text-cyan-400 border-slate-700\">⬇ Descargar CSV de ejemplo</button>\n<input id=\"tw-sfile\" type=\"file\" accept=\".csv,.txt\" hidden>\n<span id=\"tw-smsg\" class=\"text-[11px] text-slate-400 font-mono\"></span>\n</div>\n<div id=\"tw-sout\"></div>\n</section>\n<section id=\"tw-cost\" class=\"bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-4\"></section>\n<p class=\"text-[10px] text-slate-500\">Simulación ilustrativa con un modelo simplificado; no usa datos reales de ningún fabricante. El gemelo calcula lo esperado solo con las condiciones de operación; cuando el real se aparta de lo esperado, la diferencia revela la falla.</p>";
export function crearGemelo(root, twDownload, avisaTipo) {
        setH(root, HTML);
        const EQ_SHADOW = '<ellipse cx="200" cy="236" rx="150" ry="7" fill="#000" fill-opacity=".2"/>';
        const bubbles = (x, y, w, h, n) => Array.from({length: n}, (_, i) =>
            `<circle class="an-rise" cx="${x + (i * 37) % w}" cy="${y + h - 4}" r="${2 + i % 3}" style="--rise:${-(h - 8)}px;animation-delay:${(i * 0.37).toFixed(2)}s;animation-duration:${(2 + (i % 4) * 0.4).toFixed(1)}s"/>`).join('');
        const win = (x, y, w, h, id) => `<clipPath id="cw${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/></clipPath>
            <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#000" fill-opacity=".4" stroke="var(--eq-line)" stroke-width="1.2"/>
            <g clip-path="url(#cw${id})"><rect x="${x}" y="${y + h * 0.35}" width="${w}" height="${h * 0.65}" fill="#00D8F6" fill-opacity=".25"/>${bubbles(x + 4, y, w - 8, h, 8)}</g>`;
        const fan = (cx, cy, r = 7) => `<g class="an-spin"><path class="eq-s" d="M${cx - r} ${cy}h${2 * r}M${cx} ${cy - r}v${2 * r}"/></g>`;
        const EQ_SVG = {
            attrition_scrubber: () => {
                const u = (x, id) => `<g class="an-vib"><rect class="eq-f2" x="${x+38}" y="26" width="24" height="32" rx="4"/></g><rect class="eq-f" x="${x+28}" y="58" width="44" height="22" rx="3"/>
                  <path class="eq-f" d="M${x+8} 124L${x+26} 80H${x+74}L${x+92} 124Z"/><rect class="eq-f" x="${x}" y="122" width="100" height="104" rx="4"/>
                  ${win(x+9, 132, 82, 84, id)}<path class="eq-s" d="M${x+32} 134V214M${x+68} 134V214"/>
                  ${[150,174,198].map((y,i)=>`<g class="an-sweep" style="animation-delay:${i*.25}s"><path class="eq-s" stroke-width="3" d="M${x+16} ${y}l32 -9"/></g><g class="an-sweep" style="animation-delay:${i*.25+.9}s"><path class="eq-s" stroke-width="3" d="M${x+52} ${y}l32 -9"/></g>`).join('')}`;
                return u(70, 1) + u(230, 2);
            },
            coarseair: () => `<path class="eq-f" d="M134 124H266L222 196H178Z"/><path class="an-flow" d="M200 130V190"/><rect class="eq-f2" x="108" y="46" width="184" height="80" rx="6"/>
                <path class="eq-f" d="M120 46l14 -16H266l14 16Z"/>${win(124, 56, 110, 60, 1)}
                <path class="eq-f" d="M262 30V10h22v36M284 10h14v52"/><path class="an-flow" d="M273 44V18M290 18v38"/>
                <rect class="eq-y an-pulse" x="180" y="196" width="40" height="22" rx="3"/><rect class="eq-f" x="188" y="218" width="24" height="12"/><path class="eq-s" d="M124 126v70M276 126v70"/>`,
            column_flotation: () => `<rect class="eq-f" x="150" y="52" width="100" height="174" rx="6"/><path class="eq-f2" d="M150 52a50 14 0 0 1 100 0a50 14 0 0 1 -100 0z"/>
                <path class="eq-s" d="M142 40h116M142 40V22M258 40V22M142 28h116M170 40V22M200 40V22M230 40V22"/><rect class="eq-f2" x="186" y="24" width="28" height="16" rx="2"/>${win(164, 74, 72, 130, 1)}
                <path class="eq-f" d="M250 196h22v-20h26v40h-26v-14h-22z"/><path class="an-flow" d="M250 130h40v46"/><circle class="eq-y" cx="316" cy="196" r="16"/>${fan(316, 196, 10)}`,
            forced_air: () => {
                const t = (x, y, w, id) => `<rect class="eq-f" x="${x}" y="${y}" width="${w}" height="${226-y}"/><ellipse class="eq-f2" cx="${x+w/2}" cy="${y}" rx="${w/2}" ry="10"/>
                   <path class="eq-s" d="M${x} ${y-8}h${w}M${x+8} ${y-8}v-14M${x+w-8} ${y-8}v-14M${x+8} ${y-18}h${w-16}"/><g class="an-vib"><rect class="eq-f2" x="${x+w/2-12}" y="${y-30}" width="24" height="20" rx="3"/></g>${win(x+14, y+34, w-28, 80, id)}`;
                return `<rect class="eq-f2" x="334" y="46" width="42" height="180" rx="4"/>` + t(36, 76, 146, 1) + t(192, 60, 146, 2) + `<path class="an-flow" d="M182 160h10M338 120v90"/>`;
            },
            wemco_ii: () => `<rect class="eq-f" x="84" y="94" width="232" height="132" rx="8"/><ellipse class="eq-f2" cx="200" cy="94" rx="116" ry="12"/>
                <path d="M104 70H296" stroke="#FFB703" stroke-width="3" fill="none"/><path class="eq-s" d="M104 90V70M200 80V70M296 90V70"/>
                <g class="an-vib"><rect class="eq-f2" x="186" y="34" width="28" height="36" rx="4"/></g><rect class="eq-f" x="192" y="22" width="16" height="14"/>${fan(200, 29, 6)}
                ${win(150, 118, 150, 84, 1)}<rect class="eq-f2" x="104" y="170" width="26" height="56" rx="12"/>`,
            reflux: () => `<ellipse class="eq-f" cx="200" cy="64" rx="48" ry="46"/><path class="eq-f2" d="M168 24h64l-8 -12h-48z"/>${fan(200, 64, 12)}
                <circle class="eq-s an-pulse" cx="140" cy="70" r="20"/><circle class="eq-s an-pulse" cx="260" cy="70" r="20" style="animation-delay:.5s"/><path class="eq-s" d="M140 50h18M260 50h-18M152 90v22M248 90v22"/>
                <rect class="eq-f2" x="176" y="104" width="48" height="22"/><path class="eq-f" d="M104 128H296L254 212H146Z"/>
                <path class="eq-s" d="M130 128l30 84M156 128l24 84M182 128l12 84M208 128v84M234 128l-12 84M260 128l-24 84M286 128l-30 84"/>
                <path class="an-flow" d="M130 128l30 84M182 128l12 84M234 128l-12 84M286 128l-30 84"/><path class="eq-f2" d="M146 212H254l-10 14H156z"/>`,
            mixed_row: () => {
                const t = (x, y, w, id) => `<rect class="eq-f" x="${x}" y="${y}" width="${w}" height="${226-y}"/><ellipse class="eq-f2" cx="${x+w/2}" cy="${y}" rx="${w/2}" ry="9"/>${win(x+16, y+36, w-32, 84, id)}`;
                return `<rect class="eq-f2" x="326" y="40" width="40" height="186" rx="4"/>` + t(48, 92, 140, 1) + t(196, 74, 140, 2) +
                  `<path class="eq-y" d="M60 84h112M210 66h112"/><path class="eq-s" d="M110 84V60h60M250 66V44h50"/><path class="an-flow" d="M172 84L210 66M110 70V62h60"/>
                   <g class="an-vib"><rect class="eq-f2" x="96" y="62" width="22" height="20" rx="3"/><rect class="eq-f2" x="246" y="42" width="22" height="20" rx="3"/></g>${fan(107, 72, 6)}${fan(257, 52, 6)}<rect class="eq-f2" x="286" y="44" width="22" height="20" rx="3"/>`;
            }
        };
        // ===== Gemelo digital (prototipo: celda autoaspirada WEMCO II) =====
        const TW0 = {
            wl: 'Impulsores', ch: ['pw', 'vib'],
            I: [['feed', 'Alimentación', 800, 2400, 50, 1600, 't/h'], ['air', 'Flujo de aire', 20, 60, 1, 40, 'm³/min'], ['dose', 'Dosis de colector', 10, 40, 1, 25, 'g/t']],
            O: [['pw', 'Potencia agitadores', 'kW', 0, 15, 40, 300, (i, w) => 200 + i.air * .8 + i.feed * .01],
                ['rec', 'Recuperación', '%', 1, 2, 5, 0, (i, w) => Math.min(95, 62 + i.air * .25 + i.dose * .4 - i.feed / 1600 * 2 - w * .03)],
                ['ley', 'Ley de concentrado', '% Cu', 1, 1, 2.5, 0, (i, w) => 30 - i.air * .07 - i.dose * .06],
                ['nivel', 'Nivel de espuma', 'cm', 1, 4, 9, 0, (i, w) => 25 + i.air * .4 - i.dose * .1],
                ['vib', 'Vibración agitador', 'mm/s', 1, .8, 2, 7, (i, w) => 1.2 + i.feed / 2400 * .8]],
            rate: i => i.feed * i.dose / (1600 * 25) * .25,
            F: [['niv', 'Nivel descontrolado (válvula)', { nivel: -12, rec: -6, ley: 3 }, 'Nivel de espuma bajo con menor recuperación: problema en la válvula de control de nivel.'],
                ['rod', 'Rodamiento de agitador', { vib: 3.5, pw: 50 }, 'Vibración y potencia sobre lo esperado: rodamiento del agitador degradado.']]
        };
        const TW_SC = [[1, '1 s = 1 hora'], [10, '1 s = 10 horas'], [24, '1 s = 1 día (24 h)'], [168, '1 s = 1 semana (168 h)'], [720, '1 s = 1 mes (720 h)']];
        // ===== Registro de gemelos por tipo de equipo =====
        const twO = (k, l, u, d, w, b, al, fn) => [k, l, u, d, w, b, al, fn];
        const TWS = {
            wemco_ii: Object.assign({}, TW0, { key: 'wemco_ii', name: 'Celda de flotación autoaspirada WEMCO II', co: [60000, 60000, 16], lf: 'rec', lfName: 'la recuperación', cam: { ds: 15.5, ty: 3.8 }, model: twModel3D }),
            forced_air: { key: 'forced_air', name: 'Sistema de flotación por aire forzado nextSTEP', wl: 'Impulsores', ch: ['pw', 'vib'], co: [80000, 90000, 20], lf: 'rec', lfName: 'la recuperación', cam: { ds: 27, ty: 3.4 }, model: twModelForced,
                I: [['feed', 'Alimentación', 1200, 3200, 100, 2000, 't/h'], ['air', 'Caudal de aire', 40, 100, 1, 70, 'm³/min'], ['dose', 'Dosis de colector', 10, 40, 1, 25, 'g/t']],
                O: [twO('pw', 'Potencia agitadores', 'kW', 0, 15, 40, 450, (i, w) => 260 + i.air * .9 + i.feed * .015), twO('pa', 'Presión de aire', 'kPa', 0, 4, 10, 0, (i, w) => 40 + i.air * .35),
                    twO('rec', 'Recuperación', '%', 1, 2, 5, 0, (i, w) => Math.min(95, 60 + i.air * .18 + i.dose * .4 - i.feed / 2000 * 2 - w * .03)), twO('ley', 'Ley de concentrado', '% Cu', 1, 1, 2.5, 0, (i, w) => 29 - i.air * .05 - i.dose * .06),
                    twO('vib', 'Vibración agitador', 'mm/s', 1, .8, 2, 7, (i, w) => 1.3 + i.feed / 3200 * .8)],
                rate: i => i.feed * i.dose / (2000 * 25) * .25,
                F: [['sop', 'Soplador de aire degradado', { pa: -12, rec: -5, pw: -35 }, 'Presión de aire y recuperación bajo lo esperado: soplador o válvula de aire degradados.'], ['rod', 'Rodamiento de agitador', { vib: 3.5, pw: 50 }, 'Vibración y potencia sobre lo esperado: rodamiento del agitador degradado.']],
                hs: [[90, 46, 40, 30, 'Motor y accionamiento', ['pw', 'vib']], [245, 30, 40, 30, 'Motor y accionamiento', ['pw', 'vib']], [50, 110, 118, 80, 'Pulpa y espuma en la celda', ['rec', 'ley']], [206, 94, 118, 80, 'Pulpa y espuma en la celda', ['rec', 'ley']], [60, 192, 100, 30, 'Impulsor y dispersor (desgaste)', ['w', 'rul', 'vib']], [216, 176, 100, 30, 'Impulsor y dispersor (desgaste)', ['w', 'rul', 'vib']], [334, 46, 42, 180, 'Cámara de descarga', []]] },
            mixed_row: { key: 'mixed_row', name: 'Sistema de flotación mixedROW', wl: 'Impulsores', ch: ['pw', 'vib'], co: [70000, 75000, 18], lf: 'rec', lfName: 'la recuperación', cam: { ds: 27, ty: 3.4 }, model: twModelMixed,
                I: [['feed', 'Alimentación', 1000, 2800, 100, 1800, 't/h'], ['air', 'Flujo de aire', 30, 80, 1, 55, 'm³/min'], ['dose', 'Dosis de colector', 10, 40, 1, 25, 'g/t']],
                O: [twO('pw', 'Potencia agitadores', 'kW', 0, 15, 40, 420, (i, w) => 280 + i.air * .8 + i.feed * .012), twO('rec', 'Recuperación', '%', 1, 2, 5, 0, (i, w) => Math.min(95, 61 + i.air * .2 + i.dose * .4 - i.feed / 1800 * 2 - w * .03)),
                    twO('ley', 'Ley de concentrado', '% Cu', 1, 1, 2.5, 0, (i, w) => 28 - i.air * .06 - i.dose * .06), twO('nivel', 'Nivel de espuma', 'cm', 1, 4, 9, 0, (i, w) => 24 + i.air * .35 - i.dose * .1), twO('vib', 'Vibración agitador', 'mm/s', 1, .8, 2, 7, (i, w) => 1.3 + i.feed / 2800 * .8)],
                rate: i => i.feed * i.dose / (1800 * 25) * .25,
                F: [['niv', 'Nivel descontrolado (válvula)', { nivel: -12, rec: -6, ley: 3 }, 'Nivel de espuma bajo con menor recuperación: problema en la válvula de control de nivel.'], ['rod', 'Rodamiento de agitador', { vib: 3.5, pw: 50 }, 'Vibración y potencia sobre lo esperado: rodamiento del agitador degradado.']],
                hs: [[90, 56, 34, 28, 'Motor y accionamiento', ['pw', 'vib']], [240, 36, 64, 30, 'Motor y accionamiento', ['pw', 'vib']], [64, 128, 108, 84, 'Pulpa y espuma en la celda', ['rec', 'ley', 'nivel']], [212, 110, 108, 84, 'Pulpa y espuma en la celda', ['rec', 'ley', 'nivel']], [172, 60, 40, 28, 'Traspaso de pulpa', ['rec']], [326, 40, 40, 186, 'Cámara de descarga', []]] },
            column_flotation: { key: 'column_flotation', name: 'Celda de flotación en columna', wl: 'Spargers', ch: ['pw', 'vib'], co: [55000, 45000, 14], lf: 'rec', lfName: 'la recuperación', cam: { ds: 21, ty: 5.6 }, model: twModelColumn,
                I: [['feed', 'Alimentación', 100, 500, 10, 300, 't/h'], ['air', 'Caudal de aire', 20, 80, 1, 45, 'm³/h'], ['wash', 'Agua de lavado', 20, 100, 1, 60, 'm³/h']],
                O: [twO('pw', 'Potencia bomba de recirculación', 'kW', 0, 5, 15, 90, (i, w) => 35 + i.feed * .04 + i.air * .2), twO('hold', 'Holdup de aire', '%', 1, 2, 5, 0, (i, w) => 8 + i.air * .18 - w * .01),
                    twO('rec', 'Recuperación', '%', 1, 2, 5, 0, (i, w) => Math.min(93, 55 + i.air * .3 + i.wash * .05 - i.feed / 300 * 2 - w * .03)), twO('ley', 'Ley de concentrado', '% Cu', 1, 1, 2.5, 0, (i, w) => 32 - i.air * .05 + i.wash * .04),
                    twO('vib', 'Vibración de bomba', 'mm/s', 1, .8, 2, 6.5, (i, w) => 1.1 + i.feed / 500 * .7)],
                rate: i => i.feed * i.air / (300 * 45) * .22,
                F: [['spa', 'Sparger obstruido', { hold: -4, rec: -6, ley: 2 }, 'Holdup de aire y recuperación bajo lo esperado: sparger obstruido o desgastado.'], ['rod', 'Rodamiento de bomba', { vib: 3, pw: 12 }, 'Vibración y potencia sobre lo esperado: rodamiento de la bomba degradado.']],
                hs: [[164, 74, 72, 130, 'Zona de colección (pulpa)', ['rec', 'hold']], [150, 52, 100, 22, 'Zona de espuma y lavado', ['ley', 'rec']], [160, 196, 80, 30, 'Sparger de aire (desgaste)', ['hold', 'w', 'rul', 'rec']], [250, 176, 76, 40, 'Bomba y motor', ['pw', 'vib']]] },
            reflux: { key: 'reflux', name: 'Celda de flotación REFLUX', wl: 'Módulos lamelares', ch: ['pw', 'vib'], co: [90000, 120000, 24], lf: 'rec', lfName: 'la recuperación', cam: { ds: 18, ty: 4.4 }, model: twModelReflux,
                I: [['feed', 'Alimentación', 40, 160, 5, 100, 't/h'], ['fluid', 'Agua de fluidización', 100, 400, 10, 220, 'm³/h'], ['air', 'Flujo de aire', 20, 70, 1, 40, 'm³/min']],
                O: [twO('pw', 'Potencia bomba de fluidización', 'kW', 0, 8, 20, 130, (i, w) => 60 + i.fluid * .18 + i.feed * .1), twO('rec', 'Recuperación', '%', 1, 2, 5, 0, (i, w) => Math.min(95, 70 + i.air * .15 + i.fluid * .01 - i.feed / 100 * 2 - w * .03)),
                    twO('ley', 'Ley de concentrado', '% Cu', 1, 1, 2.5, 0, (i, w) => 32 - i.air * .04 + i.fluid * .01), twO('obs', 'Obstrucción de lamelas', '%', 1, 3, 8, 0, (i, w) => 3 + w * .1 + i.feed * .01), twO('vib', 'Vibración bomba', 'mm/s', 1, .8, 2, 7, (i, w) => 1.2 + i.fluid / 400 * .9)],
                rate: i => i.feed * i.fluid / (100 * 220) * .2,
                F: [['lam', 'Lamelas obstruidas', { obs: 12, rec: -5, ley: 1.5 }, 'Obstrucción de lamelas alta con recuperación baja: limpieza de los módulos lamelares.'], ['rod', 'Rodamiento de bomba', { vib: 3.5, pw: 20 }, 'Vibración y potencia sobre lo esperado: rodamiento de la bomba degradado.']],
                hs: [[152, 20, 96, 90, 'Recipiente de flotación', ['rec', 'ley']], [118, 48, 44, 44, 'Anillos de agua y aire', ['rec', 'pw']], [238, 48, 44, 44, 'Anillos de agua y aire', ['rec', 'pw']], [110, 130, 180, 82, 'Módulos lamelares (desgaste)', ['obs', 'w', 'rul', 'rec']], [150, 212, 100, 16, 'Descarga de relaves', []]] },
            coarseair: { key: 'coarseair', name: 'Celda de flotación de partículas gruesas (coarseAIR)', wl: 'Toberas y válvula', ch: ['pw', 'vib'], co: [65000, 70000, 16], lf: 'rec', lfName: 'la recuperación', cam: { ds: 25, ty: 5.4 }, model: twModelCoarse,
                I: [['feed', 'Alimentación', 80, 400, 10, 220, 't/h'], ['fluid', 'Agua de fluidización', 100, 400, 10, 200, 'm³/h'], ['air', 'Flujo de aire', 10, 60, 1, 30, 'm³/min']],
                O: [twO('pw', 'Potencia bomba de fluidización', 'kW', 0, 8, 20, 140, (i, w) => 55 + i.fluid * .2 + i.feed * .05), twO('rec', 'Recuperación de gruesos', '%', 1, 2, 5, 0, (i, w) => Math.min(92, 58 + i.air * .2 - i.feed / 220 * 2 - w * .03)),
                    twO('ley', 'Ley de concentrado', '% Cu', 1, 1, 2.5, 0, (i, w) => 27 - i.air * .04), twO('lecho', 'Altura del lecho', 'cm', 1, 4, 9, 0, (i, w) => 45 + i.fluid * .05 - i.feed * .03), twO('vib', 'Vibración bomba', 'mm/s', 1, .8, 2, 7, (i, w) => 1.2 + i.fluid / 400 * .9)],
                rate: i => i.feed * i.fluid / (220 * 200) * .25,
                F: [['val', 'Válvula de descarga atascada', { lecho: 15, rec: -5, pw: 10 }, 'Lecho alto y menor recuperación: válvula de descarga atascada o desgastada.'], ['rod', 'Rodamiento de bomba', { vib: 3.5, pw: 20 }, 'Vibración y potencia sobre lo esperado: rodamiento de la bomba degradado.']],
                hs: [[124, 56, 110, 60, 'Lecho de partículas', ['lecho', 'rec']], [108, 46, 184, 18, 'Zona de espuma', ['ley', 'rec']], [134, 126, 132, 70, 'Tolva de descarga', ['lecho']], [180, 196, 40, 22, 'Válvula de descarga (desgaste)', ['w', 'rul', 'lecho']], [262, 10, 40, 56, 'Tuberías de alimentación', []]] },
            attrition_scrubber: { key: 'attrition_scrubber', name: 'Atricionador', wl: 'Paletas', ch: ['pw', 'vib'], co: [75000, 80000, 20], lf: 'limp', lfName: 'la eficiencia de limpieza', cam: { ds: 24, ty: 5 }, model: twModelScrub,
                I: [['feed', 'Alimentación', 50, 250, 5, 150, 't/h'], ['sol', 'Porcentaje de sólidos', 55, 80, 1, 68, '%'], ['rpm', 'Velocidad de paletas', 60, 140, 1, 100, 'rpm']],
                O: [twO('pw', 'Potencia de atricionado', 'kW', 0, 15, 40, 450, (i, w) => 120 + i.rpm * 1.4 + i.sol * .7 + i.feed * .1), twO('limp', 'Eficiencia de limpieza', '%', 1, 2, 5, 0, (i, w) => Math.min(98, 60 + i.rpm * .2 + i.sol * .1 - i.feed / 150 * 3 - w * .05)),
                    twO('p80', 'P80 del producto', 'µm', 0, 10, 25, 0, (i, w) => 180 - i.rpm * .3 + w * .15), twO('temp', 'Temp. rodamientos', '°C', 0, 6, 15, 95, (i, w) => 45 + i.rpm * .15 + i.feed * .03), twO('vib', 'Vibración del eje', 'mm/s', 1, .8, 2, 7.5, (i, w) => 1.4 + i.rpm / 140)],
                rate: i => i.feed * i.sol * i.rpm / (150 * 68 * 100) * .25,
                F: [['pal', 'Paleta rota o desprendida', { vib: 3, pw: -40, limp: -6 }, 'Vibración alta con menor potencia y limpieza: paleta rota o desprendida.'], ['rod', 'Rodamiento del eje', { vib: 3.5, temp: 25, pw: 30 }, 'Vibración, temperatura y potencia sobre lo esperado: rodamiento del eje degradado.']],
                hs: [[108, 26, 24, 32, 'Motor y reductor', ['pw', 'vib', 'temp']], [268, 26, 24, 32, 'Motor y reductor', ['pw', 'vib', 'temp']], [79, 132, 82, 84, 'Paletas (desgaste)', ['w', 'rul', 'limp', 'p80', 'vib']], [239, 132, 82, 84, 'Paletas (desgaste)', ['w', 'rul', 'limp', 'p80', 'vib']], [98, 58, 44, 22, 'Rodamientos del eje', ['temp', 'vib']], [258, 58, 44, 22, 'Rodamientos del eje', ['temp', 'vib']]] }
        };
        let TW = TWS.wemco_ii;
        let twR = { w: 0, h: 0, sev: 0 }, twT = { w: 0, h: 0, sev: 0 }, twH = [], twE = {};
        let twPaused = false, twHps = 24, twMode = '3d', twCtx = null, twBuilt = false, twActive = true;
        const twq = id => root.querySelector('[id="' + id + '"]');
        const twClamp = (a, lo, hi) => Math.max(lo, Math.min(hi, a));
        const twLabel = k => { const o = TW.O.find(x => x[0] === k); return o ? o[1] : ({ w: 'Desgaste', rul: 'Vida restante', h: 'Horas operadas' })[k] || k; };

        function twCalc(st, iv, f, noise) {
            const o = {}, fx = TW.F.find(a => a[0] === f);
            TW.O.forEach(([k, , , , , , , fn]) => {
                let v = fn(iv, st.w, o);
                if (noise) v *= 1 + (azar() - .5) * .03;
                if (fx && fx[2][k]) v += fx[2][k] * st.sev;
                o[k] = v;
            });
            let pen = 0;
            TW.O.forEach(([k, , , , , , al]) => { if (al) pen += twClamp((o[k] - al * .9) / (al * .1), 0, 1) * 25; });
            const rate = TW.rate(iv) * (f === 'abr' ? 1.8 : 1);
            return { o, w: st.w, h: st.h, rate, health: twClamp(100 - st.w * .35 - pen, 0, 100), rul: st.w >= 100 ? 0 : Math.min(1e4, (100 - st.w) / (rate / 10)) };
        }

        // Esquema animado con piezas interactivas (data-pn = pieza, data-keys = indicadores que la afectan)
        function twSVG(p) {
            return `<svg viewBox="0 0 400 260" class="w-full h-full" role="img" aria-label="Esquema animado de la celda de flotación autoaspirada">${EQ_SHADOW}
              <g class="tw-body">
                <g data-pn="Estructura y tanque" data-keys=""><rect class="eq-f" x="84" y="94" width="232" height="132" rx="8"/><ellipse class="eq-f2" cx="200" cy="94" rx="116" ry="12"/><rect class="eq-f2" x="96" y="176" width="24" height="50" rx="11"/></g>
                <clipPath id="${p}cw"><rect x="130" y="112" width="140" height="104" rx="6"/></clipPath>
                <rect x="130" y="112" width="140" height="104" rx="6" fill="#000" fill-opacity=".4" stroke="var(--eq-line)" stroke-width="1.2"/>
                <g clip-path="url(#${p}cw)">
                  <g data-pn="Pulpa en la celda" data-keys="rec,ley"><rect x="130" y="140" width="140" height="76" fill="#00D8F6" fill-opacity=".25"/>${bubbles(136, 112, 128, 104, 9)}</g>
                  <g data-pn="Zona de espuma y labio de rebalse" data-keys="nivel,ley"><rect x="130" y="120" width="140" height="20" fill="#fff" fill-opacity=".2"/>${[142,160,178,196,214,232,250].map((x, i) => `<circle class="eq-s" cx="${x}" cy="${128 + (i % 2) * 6}" r="${4 + i % 2}"/>`).join('')}</g>
                  <g data-pn="Impulsor y dispersor (desgaste)" data-keys="w,rul,vib"><rect class="eq-f" x="196" y="116" width="8" height="84"/><g class="an-sweep"><path class="eq-s" stroke-width="3" d="M164 202h72"/></g><rect class="eq-f2" x="172" y="204" width="56" height="8" rx="2"/></g>
                </g>
                <g data-pn="Labio de rebalse" data-keys="nivel,ley"><path class="eq-f2" d="M84 92h30l-4 16H88zM286 92h30l-2 16h-22z"/></g>
                <g data-pn="Entrada de aire (tubo de succión)" data-keys="rec,nivel"><rect class="eq-f" x="46" y="150" width="38" height="14" rx="3"/><path class="an-flow" d="M14 157h32"/></g>
              </g>
              <path d="M104 70H296" stroke="#FFB703" stroke-width="3" fill="none"/><path class="eq-s" d="M104 90V70M200 80V70M296 90V70"/>
              <g data-pn="Motor y accionamiento" data-keys="pw,vib"><g class="an-vib"><rect class="eq-f2" x="186" y="34" width="28" height="36" rx="4"/></g><rect class="eq-f" x="192" y="22" width="16" height="14"/>${fan(200, 29, 6)}</g>
              <circle id="${p}led" cx="380" cy="20" r="8" fill="var(--tw-ok)"/></svg>`;
        }
        function twSVGg(p) {
            const hs = TW.hs.map(([x, y, w, hh, pn, keys]) => `<rect class="tw-hot" data-pn="${pn}" data-keys="${keys.join(',')}" x="${x}" y="${y}" width="${w}" height="${hh}" rx="6"/>`).join('');
            return `<svg viewBox="0 0 400 260" class="w-full h-full" role="img" aria-label="Esquema animado: ${TW.name}">${EQ_SHADOW}${EQ_SVG[TW.key]()}${hs}<circle id="${p}led" cx="380" cy="20" r="8" fill="var(--tw-ok)"/></svg>`;
        }
        function twVis(p) {
            const box = twq(p + 'vis'); if (!box) return;
            if (twMode === '3d' && twActive && typeof THREE !== 'undefined') {
                setH(box, `<i id="${p}led" class="absolute top-2 right-2 z-10 w-3.5 h-3.5 rounded-full" style="background:var(--tw-ok)"></i><div class="tw-tip" hidden></div>`);
                const v = twMkViewer(box);
                if (v) { twVW.push(v); twStartLoop(); return; }
            }
            setH(box, `<div class="w-full h-full p-2">${TW.key === 'wemco_ii' ? twSVG(p) : twSVGg(p)}</div><div class="tw-tip" hidden></div>`);
        }
        function twSetMode(m) {
            twMode = m; twDisposeViewers();
            ['twr', 'twt'].forEach(twVis);
            twSetModeButtons(); twStep(false);
        }

        // ===== Modelo 3D de la celda autoaspirada (transparente para ver el impulsor y la pulpa) =====
        let twVW = [], twVRun = false, twVLast = 0, twSpd = 1;
        const twVC = { th: .7, ph: 1.2, ds: 15.5 };
        function twModel3D() { return twBuildEq('wemco_ii'); }

        // ===== Modelos 3D de los demás equipos =====
        function twB() {
            const g = new THREE.Group(), tk = [];
            const M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, metalness: .3, roughness: .55 }, o || {}));
            const add = (geo, m, x, y, z, pn, keys) => { const me = new THREE.Mesh(geo, m); me.position.set(x || 0, y || 0, z || 0); if (pn) { me.userData.pn = pn; me.userData.keys = keys || []; } else me.raycast = () => {}; g.add(me); return me; };
            const C = { BLU: 0x1d3e91, YEL: 0xf2b705, GRY: 0x6b7480, SIL: 0xcfd5da, DRK: 0x2e3a4a, CYN: 0x0ea5c9, MOT: 0x1f6f9f, GLD: 0xd9a400 };
            const cyl = (rt, rb, h, s, open) => new THREE.CylinderGeometry(rt, rb, h, s || 36, 1, !!open), box = (w, hh, d) => new THREE.BoxGeometry(w, hh, d);
            const glass = (c, o) => M(c, Object.assign({ transparent: true, opacity: .24, side: THREE.DoubleSide }, o || {}));
            const fan = (x, y, z, r) => { const f = new THREE.Group(); f.position.set(x, y, z); g.add(f); [0, Math.PI / 2].forEach(a => { const b = new THREE.Mesh(box(r * 2, .08, .16), M(C.SIL)); b.rotation.y = a; b.raycast = () => {}; f.add(b); }); tk.push((dt, sp) => { f.rotation.y += dt * 7 * sp; }); return f; };
            const bubbles = (cx, cz, R, y0, y1, n) => { const bg = new THREE.SphereGeometry(.07, 8, 8), bm = new THREE.MeshBasicMaterial({ color: 0xe9fbff, transparent: true, opacity: .8 }), arr = []; for (let i = 0; i < n; i++) { const s = new THREE.Mesh(bg, bm), a = azar() * 6.283, r = Math.sqrt(azar()) * R; s.raycast = () => {}; s.position.set(cx + Math.cos(a) * r, y0 + azar() * (y1 - y0), cz + Math.sin(a) * r); s.userData.v = .5 + azar() * .7; g.add(s); arr.push(s); } tk.push((dt, sp) => arr.forEach(s => { s.position.y += dt * s.userData.v * sp; if (s.position.y > y1) s.position.y = y0; })); };
            const flow = (pts, n) => { const am = new THREE.MeshBasicMaterial({ color: 0xffffff }), ag = new THREE.SphereGeometry(.09, 8, 8), arr = []; for (let i = 0; i < n; i++) { const s = new THREE.Mesh(ag, am); s.raycast = () => {}; s.userData.o = i / n; g.add(s); arr.push(s); } tk.push((dt, sp) => arr.forEach(s => { s.userData.o = (s.userData.o + dt * .3 * sp) % 1; const t = s.userData.o * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(t)), f = t - i, a = pts[i], b = pts[i + 1]; s.position.set(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f); })); };
            const pipe = (x, y, z, len, r, axis, pn, keys) => { const me = add(cyl(r, r, len, 16), M(0xb9c0c6), x, y, z, pn, keys); if (axis === 'x') me.rotation.z = Math.PI / 2; if (axis === 'z') me.rotation.x = Math.PI / 2; return me; };
            const rail = (cx, cz, R, y) => { const rl = add(new THREE.TorusGeometry(R, .06, 8, 48), M(C.YEL), cx, y, cz, 'Baranda y plataforma', []); rl.rotation.x = Math.PI / 2; };
            const motor = (x, y, z, keys, pn) => { add(box(1.5, 1, 1.5), M(C.DRK), x, y, z, pn || 'Motor y accionamiento', keys); add(cyl(.55, .55, 1.5, 24), M(C.MOT), x, y + 1.2, z, pn || 'Motor y accionamiento', keys); fan(x, y + 2.05, z, .8); };
            const unit = (cx, cz, R, H, o) => {
                const y0 = .4, wn = 'Impulsor y dispersor (desgaste)';
                add(cyl(R, R, H, 48, true), glass(C.BLU), cx, y0 + H / 2, cz);
                add(cyl(R - .15, R - .15, H * .7, 36), M(C.CYN, { transparent: true, opacity: .4 }), cx, y0 + H * .35, cz, 'Pulpa en la celda', o.pulp);
                add(cyl(R - .15, R - .15, .8, 36), M(0xffffff, { transparent: true, opacity: .75, roughness: 1 }), cx, y0 + H * .7 + .4, cz, 'Zona de espuma', o.froth);
                const lip = add(new THREE.TorusGeometry(R, .2, 10, 48), M(C.SIL), cx, y0 + H, cz, 'Labio de rebalse', o.froth); lip.rotation.x = Math.PI / 2;
                add(cyl(.13, .13, H + .2, 12), M(0xaab2ba), cx, y0 + (H + .2) / 2, cz, wn, o.rot);
                const rot = new THREE.Group(); rot.position.set(cx, y0 + .6, cz); g.add(rot);
                const rd = new THREE.Mesh(cyl(R * .27, R * .27, .26, 28), M(C.GLD)); rd.userData = { pn: wn, keys: o.rot }; rot.add(rd);
                for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, bl = new THREE.Mesh(box(R * .26, .5, .12), M(C.GLD)); bl.position.set(Math.cos(a) * R * .23, .05, Math.sin(a) * R * .23); bl.rotation.y = -a; bl.userData = rd.userData; rot.add(bl); }
                tk.push((dt, sp) => { rot.rotation.y += dt * 4.5 * sp; });
                add(cyl(R * .42, R * .5, .3, 32, true), M(0x8f98a1, { side: THREE.DoubleSide }), cx, y0 + 1, cz, wn, o.rot);
                add(box(2 * R + .4, .25, 1), M(C.GRY), cx, y0 + H + .1, cz, 'Puente y base del accionamiento', []);
                motor(cx, y0 + H + .8, cz, o.motor); rail(cx, cz, R + .3, y0 + H + 1.1);
                bubbles(cx, cz, R - .4, y0 + .4, y0 + H * .7, 12);
            };
            return { g, tk, M, add, cyl, box, glass, fan, bubbles, flow, pipe, rail, motor, unit, C };
        }
        function twModelForced() { return twBuildEq('forced_air'); }
        function twModelMixed() { return twBuildEq('mixed_row'); }
        function twModelColumn() { return twBuildEq('column_flotation'); }
        function twModelReflux() { return twBuildEq('reflux'); }
        // ===== Modelo 3D de la celda de partículas gruesas (gemelo digital FLS, versión detallada) =====
        const TWC_PARTS = [["gl","b",[3.6,1.4,3.0],[0,3.65,0]],["gld","b",[3.6,0.1,3.0],[0,4.4,0]],["rib","b",[3.7,0.12,3.1],[0,3.25,0]],["rib","b",[3.7,0.12,3.1],[0,4.05,0]],["plt","b",[0.6,0.28,0.02],[0,3.8,1.51]],["fed","b",[0.9,0.7,0.9],[-1.1,4.75,0]],["fpi","l",[0.18,[-1.55,4.75,0],[-2.5,4.75,0],0],[0,0,0]],["lch","b",[3.0,0.4,0.3],[0,4.65,1.25]],["lch","b",[3.0,0.4,0.3],[0,4.65,-1.25]],["lch","b",[0.3,0.4,2.8],[1.65,4.65,0]],["lch","l",[0.17,[1.8,4.65,0],[2.6,4.65,0],0],[0,0,0]],["gl","c",[1.5,0.2,2.0,0],[0,1.95,0]],["flg","c",[0.32,0.32,0.06,0],[0,0.95,0]],["flg","c",[0.2,0.2,0.35,0],[0,0.775,0]],["flg","c",[0.32,0.32,0.06,0],[0,0.6,0]],["vlv","b",[0.5,0.45,0.4],[0,0.35,0]],["act","l",[0.09,[0,0.35,0.2],[0,0.35,0.85],0],[0,0,0]],["out","c",[0.17,0.17,0.15,0],[0,0.075,0]],["rng","o",[1.55,0.06],[0,2.8,0],[90,0,0]],["nzl","l",[0.04,[1.55,2.8,0.0],[1.4,2.8,0.0],0],[0,0,0]],["nzl","l",[0.04,[1.096,2.8,1.096],[0.99,2.8,0.99],0],[0,0,0]],["nzl","l",[0.04,[0.0,2.8,1.55],[0.0,2.8,1.4],0],[0,0,0]],["nzl","l",[0.04,[-1.096,2.8,1.096],[-0.99,2.8,0.99],0],[0,0,0]],["nzl","l",[0.04,[-1.55,2.8,0.0],[-1.4,2.8,0.0],0],[0,0,0]],["nzl","l",[0.04,[-1.096,2.8,-1.096],[-0.99,2.8,-0.99],0],[0,0,0]],["nzl","l",[0.04,[-0.0,2.8,-1.55],[-0.0,2.8,-1.4],0],[0,0,0]],["nzl","l",[0.04,[1.096,2.8,-1.096],[0.99,2.8,-0.99],0],[0,0,0]],["wpi","l",[0.1,[1.95,5.4,-0.6],[1.95,2.8,-0.6],0],[0,0,0]],["wpi","l",[0.07,[1.95,2.8,-0.6],[1.55,2.8,-0.6],0],[0,0,0]],["wpi","l",[0.1,[0.9,5.4,-0.6],[1.95,5.4,-0.6],0],[0,0,0]],["wpi","l",[0.1,[0.9,4.45,-0.6],[0.9,5.4,-0.6],0],[0,0,0]],["wpi","l",[0.1,[1.25,4.45,-0.6],[1.25,5.4,-0.6],0],[0,0,0]],["wvl","b",[0.3,0.3,0.3],[1.95,3.9,-0.6]],["str","b",[0.3,0.3,0.3],[1.9,2.9,1.0]],["str","b",[0.2,0.25,0.15],[1.9,4.1,1.2]],["str","b",[0.3,0.3,0.3],[1.9,2.9,-1.0]],["str","b",[0.2,0.25,0.15],[1.9,4.1,-1.2]],["str","b",[0.3,0.3,0.3],[-1.9,2.9,1.0]],["str","b",[0.2,0.25,0.15],[-1.9,4.1,1.2]],["str","b",[0.3,0.3,0.3],[-1.9,2.9,-1.0]],["str","b",[0.2,0.25,0.15],[-1.9,4.1,-1.2]],["ins","c",[0.1,0.1,0.3,0],[0,4.6,0]],["ins","b",[0.25,0.25,0.25],[0.95,1.6,0]],["ins","b",[0.2,0.35,0.2],[1.95,4.7,-0.6]],["ins","b",[0.12,0.12,0.12],[0,2.95,1.68]],["ins","b",[0.12,0.12,0.12],[0,0.52,0.82]],["bed","c",[1.44,0.24,1.85,0],[0,2.025,0]],["pul","b",[3.4,1.1,2.8],[0,3.5,0]],["fro","b",[3.4,0.25,2.8],[0,4.175,0]],["fwl","l",[0.2,[-1.1,4.4,0],[-1.1,3.3,0],1],[0,0,0]],["rng","o",[1.28,0.04],[0,2.8,0],[90,0,0]],["nzl","l",[0.03,[1.4,2.8,0.0],[1.28,2.8,0.0],0],[0,0,0]],["nzl","l",[0.03,[0.99,2.8,0.99],[0.905,2.8,0.905],0],[0,0,0]],["nzl","l",[0.03,[0.0,2.8,1.4],[0.0,2.8,1.28],0],[0,0,0]],["nzl","l",[0.03,[-0.99,2.8,0.99],[-0.905,2.8,0.905],0],[0,0,0]],["nzl","l",[0.03,[-1.4,2.8,0.0],[-1.28,2.8,0.0],0],[0,0,0]],["nzl","l",[0.03,[-0.99,2.8,-0.99],[-0.905,2.8,-0.905],0],[0,0,0]],["nzl","l",[0.03,[-0.0,2.8,-1.4],[-0.0,2.8,-1.28],0],[0,0,0]],["nzl","l",[0.03,[0.99,2.8,-0.99],[0.905,2.8,-0.905],0],[0,0,0]],["nzl","c",[0.22,0.22,0.03,0],[0,1.12,0]]];
        const TWE = {"wemco_ii":{"fr":5.2,"groups":[[0,0]],"roles":{"gls":["BLU",{"ds":1,"transparent":1,"opacity":0.22}],"tnk":["BLU",{},"Estanque y descarga",["rec"]],"pip":[12173510,{},"Tuberías de proceso",["rec"]],"yel":["YEL",{}],"mot":["DRK",{},"Motor y reductor",["pw","vib"]],"sil":["SIL",{},"Impulsor y dispersor (desgaste)",["w","rul","vib"]],"gry":["GRY",{},"Puente y base del accionamiento",[]],"gold":["GLD",{},"Impulsor y dispersor (desgaste)",["w","rul","vib"]],"pul":["CYN",{"transparent":1,"opacity":0.4},"Pulpa en la celda",["rec","ley"]],"fro":[16777215,{"transparent":1,"opacity":0.75,"roughness":1},"Zona de espuma",["nivel","ley"]],"ins":["DRK",{},"Instrumentación",[]],"wr":[7321576,{},"Anillo de agua de lavado",["ley"]]},"parts":[["gls","c",[3.6,3.6,5.2,0],[0,3.0,0],null,null,"Estanque WEMCO II"],["pul","c",[3.45,3.45,3.6399999999999997,0],[0,2.2199999999999998,0],null,null,"Pulpa WEMCO II"],["fro","c",[3.45,3.45,0.8,0],[0,4.44,0],null,null,"Espuma WEMCO II"],["sil","o",[3.6,0.2],[0,5.6000000000000005,0],[90,0,0],null,"Labio de rebalse WEMCO II"],["sil","c",[0.13,0.13,5.4,0],[0,3.1,0],null,0,"Eje del impulsor WEMCO II"],["gold","c",[0.9720000000000001,0.9720000000000001,0.26,0],[0,1.0,0],null,0,"Cubo del impulsor WEMCO II"],["gold","b",[0.936,0.5,0.12],[0.828,1.05,0.0],[0,-0.0,0],0,"Paleta 1 del impulsor WEMCO II"],["gold","b",[0.936,0.5,0.12],[0.414,1.05,0.717],[0,-60.0,0],0,"Paleta 2 del impulsor WEMCO II"],["gold","b",[0.936,0.5,0.12],[-0.414,1.05,0.717],[0,-120.0,0],0,"Paleta 3 del impulsor WEMCO II"],["gold","b",[0.936,0.5,0.12],[-0.828,1.05,0.0],[0,-180.0,0],0,"Paleta 4 del impulsor WEMCO II"],["gold","b",[0.936,0.5,0.12],[-0.414,1.05,-0.717],[0,-240.0,0],0,"Paleta 5 del impulsor WEMCO II"],["gold","b",[0.936,0.5,0.12],[0.414,1.05,-0.717],[0,-300.0,0],0,"Paleta 6 del impulsor WEMCO II"],["sil","c",[1.512,1.8,0.3,0],[0,1.4,0],null,null,"Estator/dispersor WEMCO II"],["gry","b",[7.6,0.25,1],[0,5.7,0],null,null,"Puente del accionamiento WEMCO II"],["sil","b",[1.0,0.6,0.8],[0,6.15,0],null,null,"Reductor WEMCO II"],["mot","c",[0.35,0.35,0.9,0],[0,6.9,0],null,null,"Motor eléctrico WEMCO II"],["mot","c",[0.37,0.37,0.1,0],[0,7.4,0],null,null,"Ventilador del motor WEMCO II"],["yel","o",[3.9,0.04],[0,6.700000000000001,0],[90,0,0],null,"Baranda del accionamiento WEMCO II"],["pip","l",[0.3,[-6.2,1.4,0],[-3.6,1.4,0]],[0,0,0],null,null,"Tubería de alimentación"],["pip","l",[0.3,[3.8,5.4,0],[5.8,5.0,0]],[0,0,0],null,null,"Tubería de descarga de concentrado"],["tnk","b",[0.1,1.1,0.8],[3.62,1.3,1.0],null,null,"Puerta de acceso"],["yel","b",[2.4,0.08,1.0],[0,6.0,2.2],null,null,"Pasarela superior"],["ins","b",[0.12,0.12,0.12],[0.6,6.15,0.2],null,null,"Sensor de vibración del reductor"],["ins","b",[0.14,0.18,0.12],[0.42,7.0,0],null,null,"Transmisor de potencia del motor"],["ins","c",[0.08,0.08,0.25],[3.2,5.8,0],null,null,"Transmisor de nivel de espuma"]]},"forced_air":{"fr":15,"groups":[[-5.2,0],[5.2,0]],"roles":{"gls":["BLU",{"ds":1,"transparent":1,"opacity":0.22}],"tnk":["BLU",{},"Estanque y descarga",["rec"]],"pip":[12173510,{},"Línea de aire forzado",["pa","rec"]],"yel":["YEL",{}],"mot":["DRK",{},"Motor y reductor",["pw","vib"]],"sil":["SIL",{},"Impulsor y dispersor (desgaste)",["w","rul","vib"]],"gry":["GRY",{},"Puente y base del accionamiento",[]],"gold":["GLD",{},"Impulsor y dispersor (desgaste)",["w","rul","vib"]],"pul":["CYN",{"transparent":1,"opacity":0.4},"Pulpa en la celda",["rec","pa"]],"fro":[16777215,{"transparent":1,"opacity":0.75,"roughness":1},"Zona de espuma",["ley","rec"]],"ins":["DRK",{},"Instrumentación",[]],"wr":[7321576,{},"Anillo de agua de lavado",["ley"]]},"parts":[["gls","c",[3.6,3.6,6,0],[-5.2,3.4,0],null,null,"Estanque celda 1"],["pul","c",[3.45,3.45,4.199999999999999,0],[-5.2,2.4999999999999996,0],null,null,"Pulpa celda 1"],["fro","c",[3.45,3.45,0.8,0],[-5.2,5.0,0],null,null,"Espuma celda 1"],["sil","o",[3.6,0.2],[-5.2,6.4,0],[90,0,0],null,"Labio de rebalse celda 1"],["sil","c",[0.13,0.13,6.2,0],[0.0,3.5,0],null,0,"Eje del impulsor celda 1"],["gold","c",[0.9720000000000001,0.9720000000000001,0.26,0],[0.0,1.0,0],null,0,"Cubo del impulsor celda 1"],["gold","b",[0.936,0.5,0.12],[0.828,1.05,0.0],[0,-0.0,0],0,"Paleta 1 del impulsor celda 1"],["gold","b",[0.936,0.5,0.12],[0.414,1.05,0.717],[0,-60.0,0],0,"Paleta 2 del impulsor celda 1"],["gold","b",[0.936,0.5,0.12],[-0.414,1.05,0.717],[0,-120.0,0],0,"Paleta 3 del impulsor celda 1"],["gold","b",[0.936,0.5,0.12],[-0.828,1.05,0.0],[0,-180.0,0],0,"Paleta 4 del impulsor celda 1"],["gold","b",[0.936,0.5,0.12],[-0.414,1.05,-0.717],[0,-240.0,0],0,"Paleta 5 del impulsor celda 1"],["gold","b",[0.936,0.5,0.12],[0.414,1.05,-0.717],[0,-300.0,0],0,"Paleta 6 del impulsor celda 1"],["sil","c",[1.512,1.8,0.3,0],[-5.2,1.4,0],null,null,"Estator/dispersor celda 1"],["gry","b",[7.6,0.25,1],[-5.2,6.5,0],null,null,"Puente del accionamiento celda 1"],["sil","b",[1.0,0.6,0.8],[-5.2,6.95,0],null,null,"Reductor celda 1"],["mot","c",[0.35,0.35,0.9,0],[-5.2,7.7,0],null,null,"Motor eléctrico celda 1"],["mot","c",[0.37,0.37,0.1,0],[-5.2,8.200000000000001,0],null,null,"Ventilador del motor celda 1"],["yel","o",[3.9,0.04],[-5.2,7.5,0],[90,0,0],null,"Baranda del accionamiento celda 1"],["gls","c",[3.6,3.6,6,0],[5.2,3.4,0],null,null,"Estanque celda 2"],["pul","c",[3.45,3.45,4.199999999999999,0],[5.2,2.4999999999999996,0],null,null,"Pulpa celda 2"],["fro","c",[3.45,3.45,0.8,0],[5.2,5.0,0],null,null,"Espuma celda 2"],["sil","o",[3.6,0.2],[5.2,6.4,0],[90,0,0],null,"Labio de rebalse celda 2"],["sil","c",[0.13,0.13,6.2,0],[0.0,3.5,0],null,1,"Eje del impulsor celda 2"],["gold","c",[0.9720000000000001,0.9720000000000001,0.26,0],[0.0,1.0,0],null,1,"Cubo del impulsor celda 2"],["gold","b",[0.936,0.5,0.12],[0.828,1.05,0.0],[0,-0.0,0],1,"Paleta 1 del impulsor celda 2"],["gold","b",[0.936,0.5,0.12],[0.414,1.05,0.717],[0,-60.0,0],1,"Paleta 2 del impulsor celda 2"],["gold","b",[0.936,0.5,0.12],[-0.414,1.05,0.717],[0,-120.0,0],1,"Paleta 3 del impulsor celda 2"],["gold","b",[0.936,0.5,0.12],[-0.828,1.05,0.0],[0,-180.0,0],1,"Paleta 4 del impulsor celda 2"],["gold","b",[0.936,0.5,0.12],[-0.414,1.05,-0.717],[0,-240.0,0],1,"Paleta 5 del impulsor celda 2"],["gold","b",[0.936,0.5,0.12],[0.414,1.05,-0.717],[0,-300.0,0],1,"Paleta 6 del impulsor celda 2"],["sil","c",[1.512,1.8,0.3,0],[5.2,1.4,0],null,null,"Estator/dispersor celda 2"],["gry","b",[7.6,0.25,1],[5.2,6.5,0],null,null,"Puente del accionamiento celda 2"],["sil","b",[1.0,0.6,0.8],[5.2,6.95,0],null,null,"Reductor celda 2"],["mot","c",[0.35,0.35,0.9,0],[5.2,7.7,0],null,null,"Motor eléctrico celda 2"],["mot","c",[0.37,0.37,0.1,0],[5.2,8.200000000000001,0],null,null,"Ventilador del motor celda 2"],["yel","o",[3.9,0.04],[5.2,7.5,0],[90,0,0],null,"Baranda del accionamiento celda 2"],["gls","b",[2.2,6.4,3.2],[11.4,3.6,0],null,null,"Cámara de descarga"],["mot","b",[3.2,1.8,2],[0,1.3,7],null,null,"Soplador de aire"],["mot","c",[0.7,0.7,1.4,0],[2.2,1.3,7],[0,0,90],null,"Motor del soplador"],["mot","c",[0.6,0.6,0.1,0],[3.0,1.3,7],[0,0,90],null,"Ventilador del soplador"],["pip","l",[0.28,[-2.6,1.6,-0.1],[-2.6,1.6,7.3]],[0,0,0],null,null,"Línea de aire forzado 1"],["pip","l",[0.28,[2.6,1.6,-0.1],[2.6,1.6,7.3]],[0,0,0],null,null,"Línea de aire forzado 2"],["pip","l",[0.28,[-2.6,1.6,0.8],[-5.2,1.6,0.8]],[0,0,0],null,null,"Ramal de aire a celda 1"],["pip","l",[0.28,[2.6,1.6,0.8],[5.2,1.6,0.8]],[0,0,0],null,null,"Ramal de aire a celda 2"],["pip","l",[0.35,[-1.6,5.2,0],[1.6,5.2,0]],[0,0,0],null,null,"Traspaso de pulpa entre celdas"],["pip","l",[0.35,[-12.6,3.0,0],[-8.8,3.0,0]],[0,0,0],null,null,"Tubería de alimentación"],["pip","l",[0.35,[8.8,5.6,0],[10.3,5.6,0]],[0,0,0],null,null,"Descarga a la cámara"],["yel","b",[11,0.1,1.2],[0,6.9,2.6],null,null,"Pasarela superior"],["ins","b",[0.14,0.14,0.14],[-2.6,2.0,3.5],null,null,"Transmisor de presión de aire"],["ins","b",[0.14,0.18,0.12],[-4.8,7.9,0],null,null,"Transmisor de potencia del motor 1"],["ins","b",[0.12,0.12,0.12],[5.8,7.45,0.2],null,null,"Sensor de vibración del reductor 2"]]},"mixed_row":{"fr":15,"groups":[[-4.8,0],[4.2,0]],"roles":{"gls":["BLU",{"ds":1,"transparent":1,"opacity":0.22}],"tnk":["BLU",{},"Estanque y descarga",["rec"]],"pip":[12173510,{},"Traspaso de pulpa",["rec","nivel"]],"yel":["YEL",{}],"mot":["DRK",{},"Motor y reductor",["pw","vib"]],"sil":["SIL",{},"Impulsor y dispersor (desgaste)",["w","rul","vib"]],"gry":["GRY",{},"Puente y base del accionamiento",[]],"gold":["GLD",{},"Impulsor y dispersor (desgaste)",["w","rul","vib"]],"pul":["CYN",{"transparent":1,"opacity":0.4},"Pulpa en la celda",["rec","ley"]],"fro":[16777215,{"transparent":1,"opacity":0.75,"roughness":1},"Zona de espuma",["nivel","ley"]],"ins":["DRK",{},"Instrumentación",[]],"wr":[7321576,{},"Anillo de agua de lavado",["ley"]]},"parts":[["gls","c",[3.4,3.4,5.6,0],[-4.8,3.1999999999999997,0],null,null,"Estanque celda 1"],["pul","c",[3.25,3.25,3.9199999999999995,0],[-4.8,2.36,0],null,null,"Pulpa celda 1"],["fro","c",[3.25,3.25,0.8,0],[-4.8,4.72,0],null,null,"Espuma celda 1"],["sil","o",[3.4,0.2],[-4.8,6.0,0],[90,0,0],null,"Labio de rebalse celda 1"],["sil","c",[0.13,0.13,5.8,0],[0.0,3.3,0],null,0,"Eje del impulsor celda 1"],["gold","c",[0.918,0.918,0.26,0],[0.0,1.0,0],null,0,"Cubo del impulsor celda 1"],["gold","b",[0.884,0.5,0.12],[0.782,1.05,0.0],[0,-0.0,0],0,"Paleta 1 del impulsor celda 1"],["gold","b",[0.884,0.5,0.12],[0.391,1.05,0.677],[0,-60.0,0],0,"Paleta 2 del impulsor celda 1"],["gold","b",[0.884,0.5,0.12],[-0.391,1.05,0.677],[0,-120.0,0],0,"Paleta 3 del impulsor celda 1"],["gold","b",[0.884,0.5,0.12],[-0.782,1.05,0.0],[0,-180.0,0],0,"Paleta 4 del impulsor celda 1"],["gold","b",[0.884,0.5,0.12],[-0.391,1.05,-0.677],[0,-240.0,0],0,"Paleta 5 del impulsor celda 1"],["gold","b",[0.884,0.5,0.12],[0.391,1.05,-0.677],[0,-300.0,0],0,"Paleta 6 del impulsor celda 1"],["sil","c",[1.428,1.7,0.3,0],[-4.8,1.4,0],null,null,"Estator/dispersor celda 1"],["gry","b",[7.2,0.25,1],[-4.8,6.1,0],null,null,"Puente del accionamiento celda 1"],["sil","b",[1.0,0.6,0.8],[-4.8,6.55,0],null,null,"Reductor celda 1"],["mot","c",[0.35,0.35,0.9,0],[-4.8,7.3,0],null,null,"Motor eléctrico celda 1"],["mot","c",[0.37,0.37,0.1,0],[-4.8,7.8,0],null,null,"Ventilador del motor celda 1"],["yel","o",[3.6999999999999997,0.04],[-4.8,7.1,0],[90,0,0],null,"Baranda del accionamiento celda 1"],["gls","c",[3.4,3.4,6.4,0],[4.2,3.6,0],null,null,"Estanque celda 2"],["pul","c",[3.25,3.25,4.4799999999999995,0],[4.2,2.6399999999999997,0],null,null,"Pulpa celda 2"],["fro","c",[3.25,3.25,0.8,0],[4.2,5.28,0],null,null,"Espuma celda 2"],["sil","o",[3.4,0.2],[4.2,6.800000000000001,0],[90,0,0],null,"Labio de rebalse celda 2"],["sil","c",[0.13,0.13,6.6000000000000005,0],[0.0,3.7,0],null,1,"Eje del impulsor celda 2"],["gold","c",[0.918,0.918,0.26,0],[0.0,1.0,0],null,1,"Cubo del impulsor celda 2"],["gold","b",[0.884,0.5,0.12],[0.782,1.05,0.0],[0,-0.0,0],1,"Paleta 1 del impulsor celda 2"],["gold","b",[0.884,0.5,0.12],[0.391,1.05,0.677],[0,-60.0,0],1,"Paleta 2 del impulsor celda 2"],["gold","b",[0.884,0.5,0.12],[-0.391,1.05,0.677],[0,-120.0,0],1,"Paleta 3 del impulsor celda 2"],["gold","b",[0.884,0.5,0.12],[-0.782,1.05,0.0],[0,-180.0,0],1,"Paleta 4 del impulsor celda 2"],["gold","b",[0.884,0.5,0.12],[-0.391,1.05,-0.677],[0,-240.0,0],1,"Paleta 5 del impulsor celda 2"],["gold","b",[0.884,0.5,0.12],[0.391,1.05,-0.677],[0,-300.0,0],1,"Paleta 6 del impulsor celda 2"],["sil","c",[1.428,1.7,0.3,0],[4.2,1.4,0],null,null,"Estator/dispersor celda 2"],["gry","b",[7.2,0.25,1],[4.2,6.9,0],null,null,"Puente del accionamiento celda 2"],["sil","b",[1.0,0.6,0.8],[4.2,7.3500000000000005,0],null,null,"Reductor celda 2"],["mot","c",[0.35,0.35,0.9,0],[4.2,8.100000000000001,0],null,null,"Motor eléctrico celda 2"],["mot","c",[0.37,0.37,0.1,0],[4.2,8.600000000000001,0],null,null,"Ventilador del motor celda 2"],["yel","o",[3.6999999999999997,0.04],[4.2,7.9,0],[90,0,0],null,"Baranda del accionamiento celda 2"],["gls","c",[1.5,1.5,6.8,0],[10,3.8,0],null,null,"Cámara de descarga"],["pip","l",[0.32,[-2.5,4.2,0],[1.9,4.2,0]],[0,0,0],null,null,"Traspaso de pulpa entre celdas"],["pip","l",[0.3,[-4.8,2.2,3.5],[-4.8,2.2,8.5]],[0,0,0],null,null,"Alimentación a la celda 1"],["pip","l",[0.3,[7.6,5.8,0],[8.6,5.8,0]],[0,0,0],null,null,"Descarga a la cámara"],["yel","b",[9.4,0.14,1.2],[-0.3,6.3,2.0],null,null,"Pasarela y tuberías"],["ins","c",[0.08,0.08,0.25],[-1.4,6.3,0],null,null,"Transmisor de nivel de espuma"],["ins","b",[0.14,0.18,0.12],[4.6,8.5,0],null,null,"Transmisor de potencia del motor 2"],["ins","b",[0.12,0.12,0.12],[-4.2,6.65,0.2],null,null,"Sensor de vibración del reductor 1"]]},"column_flotation":{"fr":4.2,"groups":[],"roles":{"gls":["BLU",{"ds":1,"transparent":1,"opacity":0.22}],"tnk":["BLU",{},"Estanque y descarga",["rec"]],"pip":[12173510,{},"Línea de recirculación",["pw"]],"yel":["YEL",{}],"mot":["DRK",{},"Motor y reductor",["pw","vib"]],"sil":["SIL",{},"Labio de rebalse",["ley","rec"]],"gry":["GRY",{},"Puente y base del accionamiento",[]],"gold":["GLD",{},"Sparger de aire (desgaste)",["hold","w","rul","rec"]],"pul":["CYN",{"transparent":1,"opacity":0.4},"Pulpa en la celda",["rec","hold"]],"fro":[16777215,{"transparent":1,"opacity":0.75,"roughness":1},"Zona de espuma",["ley","rec"]],"ins":["DRK",{},"Instrumentación",[]],"wr":[7321576,{},"Anillo de agua de lavado",["ley"]]},"parts":[["tnk","c",[2.1,2.1,0.5,0],[0,0.65,0],null,null,"Zócalo de la columna"],["gls","c",[1.7,1.7,11,0],[0,6.4,0],null,null,"Columna de flotación"],["pul","c",[1.55,1.55,8.4,0],[0,5.2,0],null,null,"Zona de colección (pulpa)"],["fro","c",[1.55,1.55,1.5,0],[0,10.7,0],null,null,"Zona de espuma y lavado"],["sil","o",[1.75,0.2],[0,11.9,0],[90,0,0],null,"Labio de rebalse"],["wr","o",[1.2,0.1],[0,10.1,0],[90,0,0],null,"Anillo de agua de lavado"],["gls","c",[1.7,0.5,1.8,0],[0,1.3,0],null,null,"Cono inferior"],["gold","o",[1.0,0.13],[0,1.9,0],[90,0,0],null,"Sparger de aire"],["gry","c",[0.5,0.5,0.8,0],[0,0.5,0],null,null,"Descarga de relaves"],["yel","b",[4.6,0.2,4.6],[0,12.1,0],null,null,"Plataforma superior"],["yel","o",[2.1,0.04],[0,12.8,0],[90,0,0],null,"Baranda"],["mot","b",[2,1.5,1.6],[4.6,1,0],null,null,"Bomba de recirculación"],["mot","c",[0.5,0.5,1.4,0],[5.9,1,0],[0,0,90],null,"Motor de la bomba"],["mot","c",[0.5,0.5,0.1,0],[6.7,1,0],[0,0,90],null,"Ventilador del motor"],["pip","l",[0.22,[0,1.2,0],[4.6,1.2,0]],[0,0,0],null,null,"Línea de recirculación"],["pip","l",[0.2,[1.7,2.0,1.7],[1.7,10.0,1.7]],[0,0,0],null,null,"Línea de agua de lavado"],["ins","b",[0.14,0.14,0.14],[1.75,3.5,0],null,null,"Transmisor de holdup de aire"],["ins","b",[0.14,0.18,0.12],[5.9,1.6,0],null,null,"Transmisor de potencia de la bomba"],["ins","b",[0.12,0.12,0.12],[4.6,1.9,0.5],null,null,"Sensor de vibración de la bomba"]]},"reflux":{"fr":5.2,"groups":[],"roles":{"gls":["BLU",{"ds":1,"transparent":1,"opacity":0.26}],"tnk":["BLU",{},"Estanque y descarga",["rec"]],"pip":[12173510,{},"Anillos de agua y aire",["rec","pw"]],"yel":["YEL",{},"Anillos de agua y aire",["rec","pw"]],"mot":["DRK",{},"Motor y reductor",["pw","vib"]],"sil":["SIL",{},"Módulos lamelares (desgaste)",["w","rul","vib"]],"gry":["GRY",{},"Puente y base del accionamiento",[]],"gold":["GLD",{"transparent":1,"opacity":0.85},"Módulos lamelares (desgaste)",["obs","w","rul","rec"]],"pul":["CYN",{"transparent":1,"opacity":0.4},"Pulpa en la celda",["rec","ley"]],"fro":[16777215,{"transparent":1,"opacity":0.75,"roughness":1},"Zona de espuma",["rec","ley"]],"ins":["DRK",{},"Instrumentación",[]],"wr":[7321576,{},"Anillo de agua de lavado",["ley"]]},"parts":[["gls","c",[2,2,3.4,0],[0,8,0],null,null,"Recipiente de flotación"],["gls","c",[0.6,2,0.9,0],[0,10.15,0],null,null,"Domo superior"],["pul","c",[1.85,1.85,2.4,0],[0,7.4,0],null,null,"Pulpa en el recipiente"],["fro","c",[1.85,1.85,0.8,0],[0,9,0],null,null,"Espuma"],["yel","o",[2.1,0.14],[0,6.8,0],[90,0,0],null,"Anillo de agua y aire 1"],["yel","o",[2.1,0.14],[0,8.8,0],[90,0,0],null,"Anillo de agua y aire 2"],["pip","l",[0.3,[0,10.7,0],[0,12.1,0]],[0,0,0],null,null,"Tubería superior de rebalse"],["gls","b",[7,3.6,4],[0,4,0],null,null,"Cámara de lamelas"],["gold","b",[0.1,3.2,3.6],[-3.0,4,0],[0,0,31.5],null,"Módulo lamelar 1"],["gold","b",[0.1,3.2,3.6],[-2.25,4,0],[0,0,31.5],null,"Módulo lamelar 2"],["gold","b",[0.1,3.2,3.6],[-1.5,4,0],[0,0,31.5],null,"Módulo lamelar 3"],["gold","b",[0.1,3.2,3.6],[-0.75,4,0],[0,0,31.5],null,"Módulo lamelar 4"],["gold","b",[0.1,3.2,3.6],[0.0,4,0],[0,0,31.5],null,"Módulo lamelar 5"],["gold","b",[0.1,3.2,3.6],[0.75,4,0],[0,0,31.5],null,"Módulo lamelar 6"],["gold","b",[0.1,3.2,3.6],[1.5,4,0],[0,0,31.5],null,"Módulo lamelar 7"],["gold","b",[0.1,3.2,3.6],[2.25,4,0],[0,0,31.5],null,"Módulo lamelar 8"],["gold","b",[0.1,3.2,3.6],[3.0,4,0],[0,0,31.5],null,"Módulo lamelar 9"],["gls","c",[3,1.0,1.6,0],[0,1.3,0],null,null,"Tolva de descarga"],["tnk","b",[0.3,2.2,0.3],[-3.3,1.5,-1.8],null,null,"Pata 1"],["tnk","b",[0.3,2.2,0.3],[3.3,1.5,-1.8],null,null,"Pata 2"],["tnk","b",[0.3,2.2,0.3],[-3.3,1.5,1.8],null,null,"Pata 3"],["tnk","b",[0.3,2.2,0.3],[3.3,1.5,1.8],null,null,"Pata 4"],["pip","l",[0.3,[-5.6,5.4,0],[-3.5,5.4,0]],[0,0,0],null,null,"Tubería de alimentación"],["mot","b",[2.2,1.6,1.8],[6,1.2,0],null,null,"Bomba de fluidización"],["mot","c",[0.55,0.55,1.4,0],[7.4,1.2,0],[0,0,90],null,"Motor de la bomba"],["mot","c",[0.5,0.5,0.1,0],[8.2,1.2,0],[0,0,90],null,"Ventilador del motor"],["pip","l",[0.24,[1.8,1.2,0],[5.4,1.2,0]],[0,0,0],null,null,"Línea de fluidización"],["ins","b",[0.14,0.14,0.14],[3.6,4.0,2.1],null,null,"Transmisor de obstrucción de lamelas"],["ins","b",[0.14,0.18,0.12],[7.4,1.8,0],null,null,"Transmisor de potencia de la bomba"],["ins","b",[0.12,0.12,0.12],[6,2.1,0.6],null,null,"Sensor de vibración de la bomba"]]}};
        function twBuildEq(key) {
            const E = TWE[key], B = twB(), { g, tk, M, add, cyl, box, C } = B;
            add(cyl(E.fr, E.fr, .4, 48), M(0x8d949b, { roughness: .9 }), 0, .2, 0, 'Fundación de hormigón', []);
            const m = new THREE.Group(); g.add(m);
            const rot = E.groups.map(p => { const gr = new THREE.Group(); gr.position.set(p[0], 0, p[1]); m.add(gr); tk.push((dt, sp) => { gr.rotation.y += dt * 4.5 * sp; }); return gr; });
            const Y = new THREE.Vector3(0, 1, 0);
            E.parts.forEach(([rl, k, a, p, rt, gi]) => {
                const R = E.roles[rl], o = Object.assign({}, R[1]); if (o.ds) o.side = THREE.DoubleSide; delete o.ds;
                let geo, pos = p, q = null;
                if (k === 'b') geo = new THREE.BoxGeometry(a[0], a[1], a[2]);
                else if (k === 'c') geo = new THREE.CylinderGeometry(a[0], a[1], a[2], 40);
                else if (k === 'o') geo = new THREE.TorusGeometry(a[0], a[1], 8, 48);
                else { const f = new THREE.Vector3(...a[1]), t = new THREE.Vector3(...a[2]), d = t.clone().sub(f); geo = new THREE.CylinderGeometry(a[0], a[0], d.length(), 16); pos = f.clone().add(t).multiplyScalar(.5).toArray(); q = new THREE.Quaternion().setFromUnitVectors(Y, d.normalize()); }
                const me = new THREE.Mesh(geo, M(typeof R[0] === 'string' ? C[R[0]] : R[0], o)); me.position.set(pos[0], pos[1], pos[2]); if (q) me.quaternion.copy(q);
                if (rt) me.rotation.set(rt[0] * Math.PI / 180, rt[1] * Math.PI / 180, rt[2] * Math.PI / 180);
                if (R[2]) { me.userData.pn = R[2]; me.userData.keys = R[3]; } else me.raycast = () => {};
                (gi === null ? m : rot[gi]).add(me);
            });
            const poly = (P, t) => { const k = (P.length - 1) * t, i = Math.min(P.length - 2, Math.floor(k)), u = k - i; return P[i].map((v, j) => v + (P[i + 1][j] - v) * u); };
            const mk = (n, col, r, fn, spd) => { const geo = new THREE.SphereGeometry(r, 8, 8), mat = new THREE.MeshBasicMaterial({ color: col }), arr = [];
                for (let i = 0; i < n; i++) { const s = new THREE.Mesh(geo, mat); s.raycast = () => {}; s.userData = { o: i / n, a: azar() * 6.2832, r: azar(), j: azar() - .5 }; m.add(s); arr.push(s); }
                tk.push((dt, sp) => arr.forEach(s => { const u = s.userData; u.o = (u.o + dt * spd * sp) % 1; const q = fn(u, u.o); s.position.set(q[0], q[1], q[2]); })); };
            TWF[key]((n, col, size, spd, fn) => mk(n, col, size / 2, fn, spd), poly, (a, b, u) => a + (b - a) * u);
            g.userData.tick = tk; return g;
        }
        function twModelCoarse() {
            const B = twB(), { g, tk, M, add, cyl, box, C } = B, S = 1.9, OY = .4;
            add(cyl(9.5, 9.5, .4, 40), M(0x8d949b, { roughness: .9 }), 0, .2, 0, 'Fundación de hormigón', []);
            const m = new THREE.Group(); m.scale.setScalar(S); m.position.y = OY; g.add(m);
            const gl = { transparent: true, opacity: .22, side: THREE.DoubleSide }, SB = 'Estanque de flotación', TO = 'Toberas de fluidización (desgaste)', VD = 'Válvula de descarga (desgaste)', AL = 'Alimentación de pulpa', LF = 'Línea de fluidización';
            const ROLE = {
                gl: [C.BLU, gl], gld: [C.DRK, { transparent: true, opacity: .35, side: THREE.DoubleSide }], rib: [C.BLU, { transparent: true, opacity: .4, side: THREE.DoubleSide }, SB, ['lecho', 'rec']], plt: [C.SIL, {}],
                fed: [C.BLU, {}, AL, []], fpi: [0xb9c0c6, {}, AL, []], lch: [C.SIL, {}, 'Canaletas de concentrado (rebose)', ['ley', 'rec']],
                flg: [C.GRY, {}, 'Descarga de relaves', []], out: [C.GRY, {}, 'Descarga de relaves', []], vlv: [C.YEL, {}, VD, ['w', 'rul', 'lecho']], act: [C.DRK, {}, VD, ['w', 'rul', 'lecho']],
                nzl: [C.GRY, {}, TO, ['w', 'rul', 'pw']], rng: [C.MOT, {}, TO, ['w', 'rul', 'pw']], wpi: [0xb9c0c6, {}, LF, ['pw']], wvl: [C.YEL, {}, 'Válvula de control de agua', ['pw']],
                str: [C.GRY, {}, 'Estructura y soportes', []], ins: [C.DRK, {}, 'Instrumentación', []],
                bed: [C.CYN, { transparent: true, opacity: .4 }, 'Lecho de partículas', ['lecho', 'rec']], pul: [C.CYN, { transparent: true, opacity: .2 }, 'Pulpa en la celda', ['rec', 'lecho']],
                fro: [0xffffff, { transparent: true, opacity: .75, roughness: 1 }, 'Zona de espuma', ['ley', 'rec']], fwl: [C.SIL, { side: THREE.DoubleSide }, AL, []]
            };
            const Y = new THREE.Vector3(0, 1, 0);
            TWC_PARTS.forEach(([rl, k, a, p, rt]) => {
                const R = ROLE[rl]; let geo, pos = p, q = null;
                if (k === 'b') geo = new THREE.BoxGeometry(a[0], a[1], a[2]);
                else if (k === 'c') geo = new THREE.CylinderGeometry(a[0], a[1], a[2], 40, 1, !!a[3]);
                else if (k === 'o') geo = new THREE.TorusGeometry(a[0], a[1], 8, 48);
                else { const f = new THREE.Vector3(...a[1]), t = new THREE.Vector3(...a[2]), d = t.clone().sub(f); geo = new THREE.CylinderGeometry(a[0], a[0], d.length(), 16, 1, !!a[3]); pos = f.clone().add(t).multiplyScalar(.5).toArray(); q = new THREE.Quaternion().setFromUnitVectors(Y, d.normalize()); }
                const me = new THREE.Mesh(geo, M(R[0], R[1])); me.position.set(pos[0], pos[1], pos[2]);
                if (q) me.quaternion.copy(q); if (rt) me.rotation.x = rt[0] * Math.PI / 180;
                if (R[2]) { me.userData.pn = R[2]; me.userData.keys = R[3]; } else me.raycast = () => {};
                m.add(me);
            });
            // Bomba y línea de fluidización (fuera de la celda)
            add(box(2, 1.6, 1.8), M(C.DRK), 6.8, 1.2, -1.14, 'Bomba de fluidización', ['pw', 'vib']);
            add(cyl(.55, .55, 1.4, 24), M(C.MOT), 8.2, 1.2, -1.14, 'Bomba de fluidización', ['pw', 'vib']).rotation.z = Math.PI / 2; B.fan(9, 1.2, -1.14, .5).rotation.z = Math.PI / 2;
            B.pipe(4.75, 1.2, -1.14, 2.1, .24, 'x', LF, ['pw']); B.pipe(3.705, 3.46, -1.14, 4.52, .19, 'y', LF, ['pw']);
            B.flow([[5.8, 1.2, -1.14], [3.705, 1.2, -1.14], [3.705, 5.72, -1.14], [2.95, 5.72, -1.14]], 6);
            // Flujos internos (coordenadas de la celda)
            const poly = (P, t) => { const k = (P.length - 1) * t, i = Math.min(P.length - 2, Math.floor(k)), u = k - i; return P[i].map((v, j) => v + (P[i + 1][j] - v) * u); };
            const mk = (n, col, r, fn, spd) => { const geo = new THREE.SphereGeometry(r, 8, 8), mat = new THREE.MeshBasicMaterial({ color: col }), arr = [];
                for (let i = 0; i < n; i++) { const s = new THREE.Mesh(geo, mat); s.raycast = () => {}; s.userData = { o: i / n, a: azar() * 6.2832, r: azar(), j: azar() - .5 }; m.add(s); arr.push(s); }
                tk.push((dt, sp) => arr.forEach(s => { const u = s.userData; u.o = (u.o + dt * spd * sp) % 1; const q = fn(u, u.o); s.position.set(q[0], q[1], q[2]); })); };
            const PP = [[-2.5, 4.75, 0], [-1.1, 4.75, 0], [-1.1, 3.3, 0], [-.4, 2.9, 0], [0, 1.3, 0]];
            mk(26, 0xd9a400, .07, (u, t) => { const p = poly(PP, t); return [p[0], p[1] + u.j * .1, p[2] + u.j * .25]; }, .12);
            mk(48, 0x7DEBFF, .06, (u, t) => { const a = Math.floor(u.a / .7854) * .7854, r = 1.3 - .3 * t + u.j * .15; return [r * Math.cos(a), 2.8 + t * 1.45, r * Math.sin(a)]; }, .14);
            mk(50, 0xfb923c, .07, (u, t) => { const y = 2.8 - t * 2.6, rr = y > .95 ? Math.max(.04, .2 + (y - .95) * .65 - .12) * u.r : .05 * u.r; return [rr * Math.cos(u.a), y, rr * Math.sin(u.a)]; }, .08);
            mk(44, 0xe9fbff, .06, (u, t) => { const x = 1.3 * u.r * Math.cos(u.a), z = 1.2 * u.r * Math.sin(u.a); if (t < .7) return [x, 3.1 + t / .7 * 1.15, z]; const w = (t - .7) / .3; return [x, 4.25 + .4 * w, z + ((z < 0 ? -1 : 1) * 1.25 - z) * w]; }, .13);
            g.userData.tick = tk; return g;
        }
        const TWA_PARTS = [["str","b",[4.4,0.12,2.1],[0,0.06,0],null,null,"Placa base"],["pan","b",[3.8,1.3,0.06],[0,0.9,0.82],null,null,"Pared frontal del tanque (vista)"],["pan","b",[3.8,1.3,0.06],[0,0.9,-0.82],null,null,"Pared posterior del tanque (vista)"],["tnk","b",[0.06,1.3,1.7],[-1.9,0.9,0],null,null,"Pared de extremo 1"],["tnk","b",[0.06,1.3,1.7],[1.9,0.9,0],null,null,"Pared de extremo 2"],["tnk","b",[0.06,1.3,1.6],[0,0.9,0],null,null,"Tabique entre celdas"],["lin","b",[1.7,0.04,1.55],[-0.95,0.27,0],null,null,"Revestimiento de goma celda 1"],["lin","b",[1.7,0.04,1.55],[0.95,0.27,0],null,null,"Revestimiento de goma celda 2"],["tnk","b",[3.9,0.2,0.2],[0,1.65,0.8],null,null,"Viga superior frontal"],["tnk","b",[3.9,0.2,0.2],[0,1.65,-0.8],null,null,"Viga superior posterior"],["tnk","b",[0.2,0.2,1.8],[-1.9,1.65,0],null,null,"Viga transversal izquierda"],["tnk","b",[0.2,0.2,1.8],[1.9,1.65,0],null,null,"Viga transversal derecha"],["feed","b",[0.7,0.9,1.2],[-2.25,1.15,0],null,null,"Cajón de alimentación"],["feed","b",[0.5,0.7,1.0],[2.15,1.0,0],null,null,"Cajón de descarga"],["hod","b",[1.5,0.9,1.5],[-0.95,2.2,0],null,null,"Cubierta de la celda 1"],["hod","b",[1.2,0.08,1.2],[-0.95,2.69,0],null,null,"Placa superior celda 1"],["plt","b",[0.5,0.22,0.02],[-1.05,2.15,0.76],null,null,"Placa FLS celda 1"],["blk","b",[0.22,0.18,0.02],[-0.6,1.95,0.76],null,null,"Abertura de inspección celda 1"],["lug","b",[0.12,0.2,0.1],[-1.5,2.78,0.6],null,null,"Oreja de izaje celda 1 (a)"],["lug","b",[0.12,0.2,0.1],[-0.3999999999999999,2.78,0.6],null,null,"Oreja de izaje celda 1 (b)"],["gbx","b",[1.1,0.5,0.9],[-0.95,2.98,0],null,null,"Reductor celda 1"],["grd","c",[0.24,0.24,0.5],[-0.95,3.48,0],null,null,"Protector del eje celda 1"],["mot","c",[0.3,0.3,0.9],[-0.95,4.18,0],null,null,"Motor eléctrico celda 1"],["mot","c",[0.32,0.32,0.12],[-0.95,4.68,0],null,null,"Ventilador del motor 1"],["sft","l",[0.07,[0.0,0.33,0],[0.0,2.9,0]],[0,0,0],null,0,"Eje impulsor celda 1 (direct drive)"],["blade","b",[0.62,0.05,0.22],[-0.36,0.6,0],[0,0,-25],0,"Paleta Ni-Hard celda 1 nivel 1 (a)"],["blade","b",[0.62,0.05,0.22],[0.36,0.6,0],[0,0,25],0,"Paleta Ni-Hard celda 1 nivel 1 (b)"],["blade","b",[0.22,0.05,0.62],[0.0,0.95,-0.36],[-25,0,0],0,"Paleta Ni-Hard celda 1 nivel 2 (a)"],["blade","b",[0.22,0.05,0.62],[0.0,0.95,0.36],[25,0,0],0,"Paleta Ni-Hard celda 1 nivel 2 (b)"],["blade","b",[0.62,0.05,0.22],[-0.36,1.3,0],[0,0,-25],0,"Paleta Ni-Hard celda 1 nivel 3 (a)"],["blade","b",[0.62,0.05,0.22],[0.36,1.3,0],[0,0,25],0,"Paleta Ni-Hard celda 1 nivel 3 (b)"],["pul","b",[1.7,1.0,1.55],[-0.95,0.8,0],null,null,"Pulpa en la celda 1"],["hod","b",[1.5,0.9,1.5],[0.95,2.2,0],null,null,"Cubierta de la celda 2"],["hod","b",[1.2,0.08,1.2],[0.95,2.69,0],null,null,"Placa superior celda 2"],["plt","b",[0.5,0.22,0.02],[0.85,2.15,0.76],null,null,"Placa FLS celda 2"],["blk","b",[0.22,0.18,0.02],[1.2999999999999998,1.95,0.76],null,null,"Abertura de inspección celda 2"],["lug","b",[0.12,0.2,0.1],[0.3999999999999999,2.78,0.6],null,null,"Oreja de izaje celda 2 (a)"],["lug","b",[0.12,0.2,0.1],[1.5,2.78,0.6],null,null,"Oreja de izaje celda 2 (b)"],["gbx","b",[1.1,0.5,0.9],[0.95,2.98,0],null,null,"Reductor celda 2"],["grd","c",[0.24,0.24,0.5],[0.95,3.48,0],null,null,"Protector del eje celda 2"],["mot","c",[0.3,0.3,0.9],[0.95,4.18,0],null,null,"Motor eléctrico celda 2"],["mot","c",[0.32,0.32,0.12],[0.95,4.68,0],null,null,"Ventilador del motor 2"],["sft","l",[0.07,[0.0,0.33,0],[0.0,2.9,0]],[0,0,0],null,1,"Eje impulsor celda 2 (direct drive)"],["blade","b",[0.62,0.05,0.22],[-0.36,0.6,0],[0,0,-25],1,"Paleta Ni-Hard celda 2 nivel 1 (a)"],["blade","b",[0.62,0.05,0.22],[0.36,0.6,0],[0,0,25],1,"Paleta Ni-Hard celda 2 nivel 1 (b)"],["blade","b",[0.22,0.05,0.62],[0.0,0.95,-0.36],[-25,0,0],1,"Paleta Ni-Hard celda 2 nivel 2 (a)"],["blade","b",[0.22,0.05,0.62],[0.0,0.95,0.36],[25,0,0],1,"Paleta Ni-Hard celda 2 nivel 2 (b)"],["blade","b",[0.62,0.05,0.22],[-0.36,1.3,0],[0,0,-25],1,"Paleta Ni-Hard celda 2 nivel 3 (a)"],["blade","b",[0.62,0.05,0.22],[0.36,1.3,0],[0,0,25],1,"Paleta Ni-Hard celda 2 nivel 3 (b)"],["pul","b",[1.7,1.0,1.55],[0.95,0.8,0],null,null,"Pulpa en la celda 2"],["ins","b",[0.12,0.12,0.12],[-0.45,2.98,0.5],null,null,"Sensor de vibración del reductor 1"],["ins","b",[0.14,0.18,0.12],[1.33,4.0,0],null,null,"Transmisor de potencia del motor 2"],["ins","c",[0.04,0.04,0.12],[-1.25,2.98,0.47],null,null,"Sensor de temperatura del reductor 1"],["ins","c",[0.08,0.08,0.25],[-2.25,1.72,0],null,null,"Transmisor de nivel (cajón de alimentación)"]];
        function twModelScrub() {
            const B = twB(), { g, tk, M, add, cyl, box, C } = B, S = 2.5;
            add(box(13, .4, 8), M(0x8d949b, { roughness: .9 }), 0, .2, 0, 'Fundación de hormigón', []);
            const m = new THREE.Group(); m.scale.setScalar(S); m.position.y = .4; g.add(m);
            const DW = { transparent: true, opacity: .22, side: THREE.DoubleSide };
            const ROLE = { pan: [C.BLU, DW], tnk: [C.BLU, {}, 'Tanque del atricionador', ['limp', 'p80']], hod: [C.BLU, {}, 'Cubiertas y protecciones', []], feed: [C.BLU, {}, 'Cajones de alimentación y descarga', []],
                gbx: [C.SIL, {}, 'Reductor', ['pw', 'temp', 'vib']], grd: [C.SIL, {}, 'Protector del eje', ['vib']], mot: [C.DRK, {}, 'Motor y reductor', ['pw', 'vib', 'temp']],
                sft: [C.SIL, {}, 'Eje impulsor', ['w', 'rul', 'vib']], blade: [C.GLD, {}, 'Paletas (desgaste)', ['w', 'rul', 'limp', 'p80', 'vib']],
                lug: [C.YEL, {}], plt: [C.SIL, {}], blk: [0x0d1117, {}], str: [C.GRY, {}, 'Estructura y base', []], ins: [C.DRK, {}, 'Instrumentación', []],
                pul: [C.CYN, { transparent: true, opacity: .4 }, 'Pulpa en el atricionador', ['limp', 'p80']], lin: [0x1a1f2a, {}, 'Revestimiento de goma', ['limp']] };
            const rot = [-.95, .95].map((x, k) => { const gr = new THREE.Group(); gr.position.set(x, 0, 0); m.add(gr); tk.push((dt, sp) => { gr.rotation.y += dt * 3.5 * sp * (k ? -1 : 1); }); return gr; });
            const Y = new THREE.Vector3(0, 1, 0);
            TWA_PARTS.forEach(([rl, k, a, p, rt, gi]) => {
                const R = ROLE[rl]; let geo, pos = p, q = null;
                if (k === 'b') geo = new THREE.BoxGeometry(a[0], a[1], a[2]);
                else if (k === 'c') geo = new THREE.CylinderGeometry(a[0], a[1], a[2], 32);
                else { const f = new THREE.Vector3(...a[1]), t = new THREE.Vector3(...a[2]), d = t.clone().sub(f); geo = new THREE.CylinderGeometry(a[0], a[0], d.length(), 16); pos = f.clone().add(t).multiplyScalar(.5).toArray(); q = new THREE.Quaternion().setFromUnitVectors(Y, d.normalize()); }
                const me = new THREE.Mesh(geo, M(R[0], R[1])); me.position.set(pos[0], pos[1], pos[2]); if (q) me.quaternion.copy(q);
                if (rt) me.rotation.set(rt[0] * Math.PI / 180, rt[1] * Math.PI / 180, rt[2] * Math.PI / 180);
                if (R[2]) { me.userData.pn = R[2]; me.userData.keys = R[3]; } else me.raycast = () => {};
                (gi === null ? m : rot[gi]).add(me);
            });
            const poly = (P, t) => { const k = (P.length - 1) * t, i = Math.min(P.length - 2, Math.floor(k)), u = k - i; return P[i].map((v, j) => v + (P[i + 1][j] - v) * u); };
            const mk = (n, col, r, fn, spd) => { const geo = new THREE.SphereGeometry(r, 8, 8), mat = new THREE.MeshBasicMaterial({ color: col }), arr = [];
                for (let i = 0; i < n; i++) { const s = new THREE.Mesh(geo, mat); s.raycast = () => {}; s.userData = { o: i / n, a: azar() * 6.2832, r: azar(), j: azar() - .5 }; m.add(s); arr.push(s); }
                tk.push((dt, sp) => arr.forEach(s => { const u = s.userData; u.o = (u.o + dt * spd * sp) % 1; const q = fn(u, u.o); s.position.set(q[0], q[1], q[2]); })); };
            const PP = [[-2.3, 1.5, 0], [-1.8, 1.2, 0], [-.95, .95, .5], [0, .45, 0], [.95, .95, .5], [1.8, 1.2, 0], [2.3, 1.1, 0]];
            const sw = cx => (u, t) => { const r = .22 + .5 * u.r, a = u.a + t * 12.566 * (cx < 0 ? 1 : -1); return [cx + r * Math.cos(a), .4 + (1 - t) * .95 + u.j * .05, .9 * r * Math.sin(a)]; };
            mk(34, 0xd9a400, .07, (u, t) => { const p = poly(PP, t); return [p[0], p[1] + u.j * .08, p[2] + u.j * .3]; }, .09);
            mk(46, 0x7DEBFF, .05, sw(-.95), .11); mk(46, 0x7DEBFF, .05, sw(.95), .11);
            g.userData.tick = tk; return g;
        }

        function twMkViewer(el) {
            let rd; const cv = document.createElement('canvas');
            cv.style.cssText = 'width:100%;height:100%;display:block;touch-action:none;cursor:grab';
            try { rd = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return null; }
            rd.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            el.insertBefore(cv, el.firstChild);
            const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .1, 300), model = TW.model(); sc.add(model);
            sc.add(new THREE.AmbientLight(0xffffff, .85)); const dl = new THREE.DirectionalLight(0xffffff, .9); dl.position.set(14, 24, 16); sc.add(dl);
            const meshes = []; model.traverse(o => { if (o.isMesh && o.userData && o.userData.pn) meshes.push(o); });
            const ray = new THREE.Raycaster(), mv = new THREE.Vector2(), tip = el.querySelector('.tw-tip'), pr = twq('tw-pair');
            const clear = () => { tip.hidden = true; twHl3D(() => false); pr.querySelectorAll('.tw-kpi').forEach(k => k.classList.remove('hl')); cv.style.cursor = 'grab'; };
            const pick = e => { const r = cv.getBoundingClientRect(); mv.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(mv, cam); const hs = ray.intersectObjects(meshes, false); return hs.length ? hs[0].object.userData : null; };
            const show = u => {
                if (!u) { clear(); return; }
                const keys = u.keys || []; twHl3D(d => d.pn === u.pn);
                pr.querySelectorAll('.tw-kpi').forEach(k => k.classList.toggle('hl', keys.includes(k.dataset.k)));
                tip.hidden = false; tip.textContent = u.pn + (keys.length ? ' → ' + keys.map(twLabel).join(', ') : ''); cv.style.cursor = 'pointer';
            };
            let drag = false, lx = 0, ly = 0;
            cv.addEventListener('pointerdown', e => { drag = true; lx = e.clientX; ly = e.clientY; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; });
            cv.addEventListener('pointermove', e => { if (drag) { twVC.th -= (e.clientX - lx) * .008; twVC.ph = twClamp(twVC.ph - (e.clientY - ly) * .008, .25, 1.55); lx = e.clientX; ly = e.clientY; } else show(pick(e)); });
            cv.addEventListener('pointerup', e => { drag = false; cv.releasePointerCapture(e.pointerId); cv.style.cursor = 'grab'; });
            cv.addEventListener('pointerleave', () => { if (!drag) clear(); });
            cv.addEventListener('wheel', e => { e.preventDefault(); twVC.ds = twClamp(twVC.ds * (1 + Math.sign(e.deltaY) * .08), 8, 48); }, { passive: false });
            return { rd, sc, cam, cv, model, meshes, el };
        }
        function twHl3D(pred) { twVW.forEach(v => v.meshes.forEach(m => { if (m.material && m.material.emissive) m.material.emissive.setHex(pred(m.userData) ? 0x2a5a8a : 0); })); }
        function twStartLoop() { if (twVRun) return; twVRun = true; twVLast = performance.now(); requestAnimationFrame(twLoop); }
        function twLoop(t) {
            if (!twVW.length || !twActive) { twVRun = false; return; }
            requestAnimationFrame(twLoop);
            const dt = Math.max(0, Math.min(.05, (t - twVLast) / 1000)); twVLast = t;
            twVW.forEach(v => {
                const w = v.el.clientWidth, hh = v.el.clientHeight;
                if (v.cv.width !== Math.floor(w * v.rd.getPixelRatio()) || v.cv.height !== Math.floor(hh * v.rd.getPixelRatio())) { v.rd.setSize(w, hh, false); v.cam.aspect = w / hh; v.cam.updateProjectionMatrix(); }
                v.model.userData.tick.forEach(f => f(dt, twSpd));
                v.cam.position.set(twVC.ds * Math.sin(twVC.ph) * Math.sin(twVC.th), TW.cam.ty + twVC.ds * Math.cos(twVC.ph), twVC.ds * Math.sin(twVC.ph) * Math.cos(twVC.th)); v.cam.lookAt(0, TW.cam.ty, 0);
                v.rd.render(v.sc, v.cam);
            });
        }
        function twDisposeViewers() { twVW.forEach(v => { try { v.rd.dispose(); v.rd.forceContextLoss(); } catch (e) {} }); twVW = []; }
        const twKpi = (id, l, k) => `<div class="tw-kpi bg-slate-950 border border-slate-800 rounded-xl p-2.5" data-k="${k}"><span class="text-[10px] text-slate-400 uppercase block leading-tight">${l}</span><b id="${id}" class="text-sm font-mono text-slate-100">–</b></div>`;
        function twPanel(p, title, badge, tone) {
            const kp = TW.O.map((o, i) => twKpi(p + 'k' + i, o[1], o[0])).join('') + twKpi(p + 'kw', 'Desgaste', 'w') + twKpi(p + 'kr', 'Vida restante', 'rul') + twKpi(p + 'kh', 'Horas operadas', 'h');
            return `<div class="bg-slate-900 border ${tone} rounded-2xl p-4 shadow-lg space-y-3">
                <div class="flex items-center justify-between"><h3 class="text-sm font-extrabold text-slate-100">${title}</h3><span class="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">${badge}</span></div>
                <div class="tw-vis relative h-72 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center overflow-hidden" id="${p}vis"></div>
                <p class="text-[10px] text-slate-500">Pasa el cursor por una pieza para ver sus indicadores, o por un indicador para ver su pieza.</p>
                <div class="flex justify-between text-xs"><span class="text-slate-400">Índice de salud</span><b id="${p}hv" class="font-mono text-slate-100"></b></div>
                <div class="h-2 rounded-full bg-slate-800 overflow-hidden"><i id="${p}hb" class="block h-full"></i></div>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">${kp}</div></div>`;
        }
        function twBuild() {
            twDisposeViewers();
            { const sel = twq('tw-eq'); if (!sel.options.length) setH(sel, Object.keys(TWS).map(k => `<option value="${k}">${TWS[k].name}</option>`).join('')); sel.value = TW.key; twq('tw-title').textContent = TW.name; twq('tw-btn-chg').textContent = 'Cambiar ' + TW.wl.toLowerCase(); }
            twR = { w: 0, h: 0, sev: 0 }; twT = { w: 0, h: 0, sev: 0 }; twH = []; twE = {}; twPaused = false; twCC = 0; twHS = null; twSD = null; twCP = null;
            twq('tw-pp').textContent = '⏸ Pausar';
            const inp = 'w-full accent-cyan-500';
            setH(twq('tw-ctl'), TW.I.map(([k, l, mn, mx, st, v, u]) => `<div><label class="text-[11px] text-slate-400 flex justify-between mb-1">${l}<output id="two_${k}" class="font-mono text-cyan-400"></output></label><input id="twi_${k}" type="range" min="${mn}" max="${mx}" step="${st}" value="${v}" class="${inp}"></div>`).join('') +
                `<div><label class="text-[11px] text-slate-400 block mb-1">Falla en el activo real (el gemelo no la conoce)</label><select id="twf" class="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-lg p-2"><option value="">Sin falla</option>${TW.F.map(f => `<option value="${f[0]}">${f[1]}</option>`).join('')}<option value="abr">Desgaste abrasivo acelerado</option></select></div>` +
                `<div><label class="text-[11px] text-slate-400 block mb-1">Escala de tiempo</label><select id="tws" class="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-lg p-2">${TW_SC.map(s => `<option value="${s[0]}"${s[0] === twHps ? ' selected' : ''}>${s[1]}</option>`).join('')}</select></div>`);
            setH(twq('tw-pair'), twPanel('twr', 'Activo real', 'sensores de planta', 'border-slate-800') + twPanel('twt', 'Gemelo digital', 'modelo esperado', 'border-amber-500/30'));
            const outs = () => TW.I.forEach(a => twq('two_' + a[0]).textContent = twq('twi_' + a[0]).value + ' ' + a[6]);
            TW.I.forEach(a => twq('twi_' + a[0]).oninput = () => { outs(); twStep(false); });
            twq('twf').onchange = () => { twR.sev = 0; twStep(false); };
            twq('tws').onchange = e => { twHps = +e.target.value; twScaleNote(); };
            const pr = twq('tw-pair');
            pr.onmouseover = e => {
                const g = e.target.closest && e.target.closest('[data-pn]');
                if (g) {
                    const keys = (g.dataset.keys || '').split(',').filter(Boolean);
                    pr.querySelectorAll('.tw-kpi').forEach(k => k.classList.toggle('hl', keys.includes(k.dataset.k)));
                    const tip = g.closest('.tw-vis') && g.closest('.tw-vis').querySelector('.tw-tip');
                    if (tip) { tip.hidden = false; tip.textContent = g.dataset.pn + (keys.length ? ' → ' + keys.map(twLabel).join(', ') : ''); }
                    return;
                }
                const k = e.target.closest && e.target.closest('.tw-kpi[data-k]');
                if (k) { pr.querySelectorAll('[data-pn]').forEach(x => x.classList.toggle('tw-hl', (x.dataset.keys || '').split(',').includes(k.dataset.k))); twHl3D(d => (d.keys || []).includes(k.dataset.k)); }
            };
            pr.onmouseout = () => {
                pr.querySelectorAll('.tw-kpi').forEach(k => k.classList.remove('hl'));
                pr.querySelectorAll('.tw-hl').forEach(x => x.classList.remove('tw-hl')); twHl3D(() => false);
                pr.querySelectorAll('.tw-tip').forEach(t => t.hidden = true);
            };
            ['twr', 'twt'].forEach(twVis);
            twCostInit(); twSensInit(); avisaTipo(TW.key);
            outs(); twScaleNote(); twSetModeButtons(); twBuilt = true; twUpdateCtx(); twStep(false);
        }
        function twSetModeButtons() { ['schema', '3d'].forEach(k => twq('tw-mode-' + k).className = 'px-2 py-1 rounded-lg border text-[11px] font-bold ' + (k === twMode ? 'bg-[#003366] text-white border-cyan-500/40' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700')); }
        function twScaleNote() { const l = { 1: '1 hora', 10: '10 horas', 24: '1 día', 168: '1 semana', 720: '1 mes' }[twHps]; twq('tw-scale-note').textContent = '1 segundo = ' + l + ' de operación.'; }
        function twUpdateCtx() {
            const el = twq('tw-context');
            el.classList.toggle('hidden', !twCtx);
            
            if (twCtx) el.textContent = `Equipo ${twCtx.pn} · ${twCtx.faena} · TR ${twCtx.tr}% → el gemelo parte con ${100 - twCtx.tr}% de desgaste`;
        }

        function twChart(a, b, th, al, d) {
            const X0 = 46, W = 284, Y0 = 12, H = 126, n = a.length; if (n < 2) return '';
            const all = a.concat(b); let mn = Math.min(...all), mx = Math.max(...all);
            if (al && al < mx * 1.4 && al > mn * .6) { mn = Math.min(mn, al); mx = Math.max(mx, al); }
            const pd = (mx - mn) * .18 || 1; mn -= pd; mx += pd;
            const px = i => X0 + (60 - n + i) / 59 * W, py = v => Y0 + H - (v - mn) / (mx - mn) * H;
            const T = (x, y, t, an) => `<text x="${x}" y="${y}" text-anchor="${an}" font-size="9" fill="var(--tw-muted)">${t}</text>`;
            let s = '';
            for (let k = 0; k < 5; k++) { const v = mn + (mx - mn) * k / 4, y = py(v).toFixed(1); s += `<line x1="${X0}" x2="${X0 + W}" y1="${y}" y2="${y}" stroke="var(--tw-line)"/>` + T(X0 - 5, +y + 3, v.toFixed(d), 'end'); }
            for (let k = 0; k < 5; k++) { const sl = Math.round(k / 4 * 59), i = sl - (60 - n), x = (X0 + sl / 59 * W).toFixed(1); s += (i >= 0 ? T(x, Y0 + H + 13, Math.round(th[i]).toLocaleString('es-CL') + ' h', 'middle') : ''); }
            if (al && al > mn && al < mx) { const y = py(al).toFixed(1); s += `<line x1="${X0}" x2="${X0 + W}" y1="${y}" y2="${y}" stroke="var(--tw-bad)" stroke-dasharray="5 4" opacity=".7"/><text x="${X0 + W - 3}" y="${y - 3}" text-anchor="end" font-size="9" fill="var(--tw-bad)">alarma</text>`; }
            const pl = r => r.map((v, i) => px(i).toFixed(1) + ',' + py(v).toFixed(1)).join(' ');
            return s + `<polyline points="${pl(b)}" fill="none" stroke="var(--tw-twin)" stroke-width="2.2" stroke-dasharray="6 4"/><polyline points="${pl(a)}" fill="none" stroke="var(--tw-real)" stroke-width="2.4"/>`;
        }
        function twSetP(p, m, spd) {
            TW.O.forEach(([k, , u, d, , , al], i) => { const e = twq(p + 'k' + i); e.textContent = m.o[k].toFixed(d) + ' ' + u; e.className = 'text-sm font-mono ' + (al ? (m.o[k] >= al ? 'tw-bad' : m.o[k] >= al * .92 ? 'tw-warn' : 'tw-ok') : 'text-slate-100'); });
            const w = twq(p + 'kw'); w.textContent = m.w.toFixed(1) + ' %'; w.className = 'text-sm font-mono ' + (m.w >= 90 ? 'tw-bad' : m.w >= 70 ? 'tw-warn' : 'tw-ok');
            const r = twq(p + 'kr'); r.textContent = m.rul >= 1e4 ? '>10 000 h' : m.rul.toFixed(0) + ' h'; r.className = 'text-sm font-mono ' + (m.rul < 300 ? 'tw-bad' : m.rul < 800 ? 'tw-warn' : 'tw-ok');
            twq(p + 'kh').textContent = m.h.toLocaleString('es-CL') + ' h';
            const col = m.health > 70 ? 'var(--tw-ok)' : m.health > 45 ? 'var(--tw-warn)' : 'var(--tw-bad)';
            twq(p + 'hv').textContent = m.health.toFixed(0);
            const hb = twq(p + 'hb'); hb.style.width = m.health + '%'; hb.style.background = col;
            const ld = twq(p + 'led'); if (ld) { if (ld.tagName === 'circle') ld.setAttribute('fill', col); else ld.style.background = col; }
            const vis = twq(p + 'vis'); vis.style.setProperty('--sp', spd); vis.classList.toggle('tw-sh', m.health < 60); twSpd = +spd;
        }
        function twStep(adv) {
            if (!twBuilt) return; pintar();
            const iv = {}; TW.I.forEach(a => iv[a[0]] = +twq('twi_' + a[0]).value);
            const f = twq('twf').value, r = twCalc(twR, iv, f, true), t = twCalc(twT, iv, '', false), k = twHps / 10;
            const I0 = TW.I[0], spd = (.6 + (iv[I0[0]] - I0[2]) / (I0[3] - I0[2])).toFixed(2);
            const lf = t.o[TW.lf] ? Math.max(0, (t.o[TW.lf] - r.o[TW.lf]) / t.o[TW.lf]) : 0;
            if (adv) { twCostAcc(lf); twR.w = Math.min(100, twR.w + r.rate * k); twT.w = Math.min(100, twT.w + t.rate * k); twR.h += twHps; twT.h += twHps; if (f && f !== 'abr') twR.sev = Math.min(1, twR.sev + .012 * k); }
            TW.ch.forEach((c, j) => { const hh = twH[j] = twH[j] || { r: [], t: [], th: [] }; hh.r.push(r.o[c]); hh.t.push(t.o[c]); hh.th.push(twR.h); if (hh.r.length > 60) { hh.r.shift(); hh.t.shift(); hh.th.shift(); } });
            TW.O.forEach(([key]) => { twE[key] = (twE[key] || 0) * .7 + (r.o[key] - t.o[key]) * .3; });
            twSetP('twr', r, spd); twSetP('twt', t, spd);
            const rows = TW.O.map(([key, l, u, d, w, b]) => [l + ' (' + u + ')', x => x.o[key], d, w, b]).concat([['Desgaste (%)', x => x.w, 1, 3, 8], ['Vida restante (h)', x => x.rul, 0, 0, 0], ['Salud (pts)', x => x.health, 0, 8, 20]]);
            setH(twq('tw-dtb'), rows.map(([n, fn, d, w, b]) => {
                const dv = fn(r) - fn(t), pc = fn(t) ? dv / fn(t) * 100 : 0, a = Math.abs(dv);
                const st = b ? (a >= b ? 'bad' : a >= w ? 'warn' : 'ok') : (Math.abs(pc) >= 40 ? 'bad' : Math.abs(pc) >= 15 ? 'warn' : 'ok'), sg = dv > 0 ? '+' : '';
                return `<tr><td class="p-2.5 text-slate-200">${n}</td><td class="p-2.5 text-right">${fn(r).toFixed(d)}</td><td class="p-2.5 text-right">${fn(t).toFixed(d)}</td><td class="p-2.5 text-right">${sg}${dv.toFixed(d)}</td><td class="p-2.5 text-right">${sg}${pc.toFixed(1)}%</td><td class="p-2.5 text-center"><span class="tw-chip ${st}">${st === 'ok' ? 'OK' : st === 'warn' ? 'Alerta' : 'Crítico'}</span></td></tr>`;
            }).join(''));
            const lg = '<span class="font-mono text-[10px] font-normal"><i class="not-italic" style="color:var(--tw-real)">━ Real</i> <i class="not-italic" style="color:var(--tw-twin)">┅ Gemelo</i></span>';
            [0, 1].forEach(j => { const hh = twH[j], o = TW.O.find(x => x[0] === TW.ch[j]); setH(twq('tw-h' + j), `<span>${o[1]} (${o[2]})</span>` + lg); setH(twq('tw-c' + j), twChart(hh.r, hh.t, hh.th, o[6], o[3])); });
            const D = [], FM = []; TW.F.forEach(fl => { if (Object.keys(fl[2]).every(key => { const e = fl[2][key], w = TW.O.find(x => x[0] === key)[4] * .7; return e > 0 ? twE[key] >= w : twE[key] <= -w; })) { D.push(['bad', fl[3]]); FM.push(fl[1]); } });
            if (r.w - t.w > 3) D.push(['warn', 'El desgaste real supera lo esperado: posible mineral más abrasivo o fuera de especificación. Adelantar la inspección y el cambio de piezas de desgaste.']);
            if (!D.length) D.push(['ok', 'El real y el gemelo concuerdan: sin anomalías. Prueba inyectar una falla para ver cómo aparece la diferencia.']);
            if (adv || !twHS) twHistPush(r, t);
            twCostCalc({ faults: FM, wear: r.w, wl: TW.wl, frac: lf, h: r.h, health: r.health });
            setH(twq('tw-diag'), D.map(x => `<li class="flex gap-2 items-start p-2 rounded-lg border border-slate-800 bg-slate-950"><span class="tw-chip ${x[0]} shrink-0">${x[0] === 'ok' ? 'OK' : x[0] === 'warn' ? 'Alerta' : 'Crítico'}</span><span class="text-slate-300">${x[1]}</span></li>`).join(''));
        }
        function twShow() { if (!twBuilt) twBuild(); else { if (twMode === '3d' && !twVW.length) ['twr', 'twt'].forEach(twVis); twStep(false); } }
        function twTogglePause() { twPaused = !twPaused; twq('tw-pp').textContent = twPaused ? '▶ Reanudar' : '⏸ Pausar'; }
        function twChangeImpellers() { twR.w = 0; twT.w = 0; twStep(false); }
        function twSetEquip(key) { if (!TWS[key]) return; TW = TWS[key]; twCtx = null; twVC.ds = TW.cam.ds; twq('tw-eq').value = key; twBuild(); }
        function twReset() { twCtx = null; twBuild(); }
        const reloj = setInterval(() => { if (!twPaused) twStep(true); }, 1000);


        // ===== Tooltips de cálculo =====
        const twEsc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const twTpRaw = (t, f, d) => '<b>' + t + '</b>' + (f ? '<span class="fm">' + f + '</span>' : '') + (d ? d : '');
        const twTp = (t, f, d) => twEsc('<b>' + t + '</b>' + (f ? '<span class="fm">' + f + '</span>' : '') + (d ? d : ''));
        const tc = document.createElement('div'); tc.className = 'tipc'; tc.hidden = true; root.appendChild(tc); let cur = null;
        const tcHide = () => { tc.hidden = true; cur = null; };
        root.addEventListener('mousemove', e => {
            const el = e.target.closest && e.target.closest('[data-t]'); if (!el) { if (cur) tcHide(); return; }
            const key = el.getAttribute('data-t'); if (cur !== key) { setH(tc, key); cur = key; }
            tc.hidden = false; const r = root.getBoundingClientRect(), k = r.width / root.offsetWidth || 1, x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k;
            tc.style.left = Math.max(8, Math.min(x + 14, root.offsetWidth - tc.offsetWidth - 8)) + 'px'; tc.style.top = (y + 18 + tc.offsetHeight > root.offsetHeight ? Math.max(8, y - tc.offsetHeight - 14) : y + 18) + 'px';
        });
        root.addEventListener('mouseleave', tcHide);

        // ===== Impacto económico =====
        let twCC = 0, twHS = null, twCP = null, twSD = null;
                function twCostHTML() {
            const NI = 'w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-lg p-2 font-mono';
            const n = (id, l, v, s, tip) => `<div data-t="${tip}"><label class="text-[11px] text-slate-400 block mb-1"><span class="tt">${l}</span></label><input id="tc${id}" type="number" min="0" step="${s}" value="${v}" class="${NI}"></div>`;
            return `<h3 class="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2">🪙 Impacto económico <span class="px-2 py-0.5 rounded-full text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 normal-case font-mono">estimación ilustrativa</span></h3>
            <p class="text-xs text-slate-400">Pasa el cursor (o toca) sobre los títulos subrayados y los valores para ver cómo se calculan.</p>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">${n('H', 'Costo de parada (US$/h)', TW.co[0], 1000, twTp('Costo de parada (US$/h)', 't/h procesadas × ley × recuperación × precio del metal − costos variables que se evitan', 'Es lo que deja de ganar la planta por cada hora que el equipo está detenido.<br>Aquí lo ingresas directamente.'))}${n('P', 'Repuestos del cambio de piezas (US$)', TW.co[1], 5000, twTp('Repuestos del cambio de piezas (US$)', 'Σ (cantidad de piezas × precio unitario) + insumos', 'Costo de las piezas de desgaste que se reemplazan (' + TW.wl.toLowerCase() + ' y afines).'))}${n('D', 'Duración de la parada de mantención (h)', TW.co[2], 1, twTp('Duración de la parada (h)', 'horas de desmontaje + cambio + montaje + puesta en marcha', 'Se multiplica por el costo de parada para valorizar la producción que se pierde mientras el equipo está detenido.'))}</div>
            <div class="flex items-center justify-between gap-2 flex-wrap"><h4 class="text-[11px] text-slate-400 font-bold">Supuestos del modelo (editables)</h4><button id="tcSB" type="button" class="text-[10px] font-bold px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-slate-700">Ocultar supuestos</button></div>
            <div id="tcSA" class="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">${n('a1', 'Parada planificada: % del costo de parada', 50, 5, twTp('Parada planificada (%)', 'pérdida = costo de parada × este %', 'Una parada coordinada con una ventana de mantención pierde solo una parte de la producción de una parada no planificada.'))}${n('a2', 'Parada por falla: veces más larga', 2.5, .1, twTp('Duración de la parada por falla (veces)', 'duración no planificada = duración × este valor', 'Una falla imprevista toma más tiempo: diagnóstico, logística de repuestos y puesta en marcha.'))}${n('a3', 'Repuesto por falla: sobrecosto (%)', 50, 5, twTp('Sobrecosto del repuesto por falla (%)', 'repuesto no planificado = repuesto × (1 + este %)', 'Compras urgentes, fletes expresos y daños secundarios encarecen el repuesto.'))}${n('a4', 'Falla puntual: % del repuesto', 30, 5, twTp('Falla puntual: % del repuesto', 'repuesto de la falla = repuestos × este %', 'Una falla puntual (por ejemplo, un rodamiento) requiere solo una parte de las piezas de un cambio completo.'))}${n('a5', 'Falla puntual: % de la duración', 50, 5, twTp('Falla puntual: % de la duración', 'duración de la falla = duración × este %', 'Una falla puntual se repara en menos tiempo que un cambio completo de piezas.'))}</div>
            <div id="tcK" class="grid grid-cols-2 lg:grid-cols-4 gap-3"></div>
            <div class="overflow-x-auto border border-slate-800 rounded-xl"><table class="w-full text-left text-xs font-mono"><thead class="bg-slate-950 text-slate-400 uppercase text-[10px]"><tr><th class="p-2.5">Alerta</th><th class="p-2.5"><span class="tt" id="tct1">Intervenir a tiempo</span></th><th class="p-2.5"><span class="tt" id="tct2">Esperar la falla</span></th><th class="p-2.5"><span class="tt" data-t="${twTp('Ahorro', 'Esperar la falla − Intervenir a tiempo', 'Es el costo que se evita por actuar cuando el gemelo detecta la anomalía.')}">Ahorro</span></th></tr></thead><tbody id="tcT" class="divide-y divide-slate-800"></tbody></table></div>
            <div class="flex flex-wrap items-center gap-3"><button id="tcX" class="px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 border bg-[#003366] hover:bg-[#002244] text-white border-cyan-500/40">⬇ Exportar a Excel</button><span id="tcXM" class="text-[11px] text-slate-400 font-mono"></span></div>
            <p class="text-[10px] text-slate-500">Los supuestos son reglas simples para ilustrar el concepto, no datos reales. El Excel exportado incluye fórmulas para que puedas editarlas allí.</p>`;
        }
        function twCostInit() {
            const el = twq('tw-cost'); setH(el, twCostHTML());
            ['H', 'P', 'D', 'a1', 'a2', 'a3', 'a4', 'a5'].forEach(i => twq('tc' + i).oninput = () => twCostCalc(twCP));
            twq('tcX').onclick = twXls;
            const sa = twq('tcSA'), sb = twq('tcSB');
            sb.onclick = () => { const off = sa.classList.toggle('hidden'); sb.textContent = off ? 'Ver supuestos' : 'Ocultar supuestos'; };
        }
        function twCostCalc(a) {
            twCP = a || twCP; a = twCP; if (!a || !twq('tcH')) return;
            const v = id => +twq('tc' + id).value || 0, H = v('H'), P = v('P'), D = v('D'), pl = v('a1') / 100, mu = v('a2'), pr = 1 + v('a3') / 100, ff = v('a4') / 100, fd = v('a5') / 100;
            const $ = x => 'US$ ' + Math.round(x).toLocaleString('es-CL'), nf = x => String(+x.toFixed(2)).replace('.', ','), pc = x => Math.round(x * 100) + ' %';
            const rows = a.faults.map(f => { const pf = P * ff, df = D * fd; return [f, pf + df * H * pl, pf * pr + df * mu * H, $(pf) + ' + ' + nf(df) + ' h × ' + $(H) + ' × ' + nf(pl), nf(pr) + ' × ' + $(pf) + ' + ' + nf(mu) + ' × ' + nf(df) + ' h × ' + $(H)]; });
            if (a.wear >= 70) rows.push(['Desgaste de ' + a.wl.toLowerCase() + ' (' + a.wear.toFixed(0) + ' %)', P + D * H * pl, P * pr + D * mu * H, $(P) + ' + ' + nf(D) + ' h × ' + $(H) + ' × ' + nf(pl), nf(pr) + ' × ' + $(P) + ' + ' + nf(mu) + ' × ' + nf(D) + ' h × ' + $(H)]);
            twq('tct1').setAttribute('data-t', twTpRaw('Intervenir a tiempo', 'Falla puntual: ' + pc(ff) + ' repuestos + ' + pc(fd) + ' duración × costo de parada × ' + pc(pl) + '<br>Desgaste: repuestos + duración × costo de parada × ' + pc(pl), 'Se interviene en una parada planificada, apenas se detecta la alerta.'));
            twq('tct2').setAttribute('data-t', twTpRaw('Esperar la falla', 'Falla puntual: ' + nf(pr) + ' × (' + pc(ff) + ' repuestos) + ' + nf(mu) + ' × (' + pc(fd) + ' duración) × costo de parada<br>Desgaste: ' + nf(pr) + ' × repuestos + ' + nf(mu) + ' × duración × costo de parada', 'La parada no es planificada: dura ' + nf(mu) + ' veces más, pierde el 100 % de la producción y el repuesto cuesta ' + pc(pr - 1) + ' más.'));
            const sav = rows.reduce((s, r) => s + r[2] - r[1], 0);
            const k = (l, x, c, tip) => `<div class="bg-slate-950 border border-slate-800 rounded-xl p-3" data-t="${tip}"><span class="tt text-[10px] text-slate-400 uppercase block leading-tight mb-1">${l}</span><b class="text-sm font-mono ${c || 'text-slate-100'}">${x}</b></div>`;
            setH(twq('tcK'), k('Pérdida de producción ahora', $(H * a.frac) + ' /h', a.frac > .02 ? 'tw-bad' : 'tw-ok', twTp('Pérdida de producción ahora', 'Costo de parada × fracción de producción perdida', 'La fracción compara el real con el gemelo: (gemelo − real) ÷ gemelo, en ' + TW.lfName + '.<br>Ahora: ' + $(H) + '/h × ' + (a.frac * 100).toFixed(1) + ' % = ' + $(H * a.frac) + '/h')) +
                k('Pérdida acumulada por desvío', $(twCC), twCC > 0 ? 'tw-warn' : 'tw-ok', twTp('Pérdida acumulada por desvío', 'Σ (pérdida por hora × horas simuladas por segundo)', 'Cada segundo se suma la pérdida por hora multiplicada por las horas que representa ese segundo (escala de tiempo: 1 s = ' + twHps + ' h).<br>Acumulado hasta ahora: ' + $(twCC))) +
                k('Ahorro potencial por actuar a tiempo', $(sav), sav > 0 ? 'tw-ok' : '', twTp('Ahorro potencial por actuar a tiempo', 'Σ (costo si se espera la falla − costo si se interviene a tiempo)', 'Se suma sobre las alertas activas: fallas detectadas por el gemelo y desgaste de 70 % o más.<br>Ahora: ' + (rows.length ? rows.map(r => $(r[2]) + ' − ' + $(r[1])).join(' + ') + ' = ' : 'sin alertas = ') + $(sav))) +
                k('Cambio planificado de piezas', $(P + D * H * pl), '', twTp('Cambio planificado de piezas', 'Repuestos + duración × costo de parada × ' + pc(pl), 'Cambio coordinado con una ventana de mantención.<br>' + $(P) + ' + ' + nf(D) + ' h × ' + $(H) + ' × ' + nf(pl) + ' = ' + $(P + D * H * pl))));
            setH(twq('tcT'), rows.length ? rows.map(r => `<tr><td class="p-2.5 text-slate-200">${r[0]}</td><td class="p-2.5" data-t="${twTp('Intervenir a tiempo', r[3] + ' = ' + $(r[1]), 'Parada planificada apenas se detecta la alerta.')}">${$(r[1])}</td><td class="p-2.5" data-t="${twTp('Esperar la falla', r[4] + ' = ' + $(r[2]), 'Parada no planificada: ' + nf(mu) + ' veces más larga y repuesto ' + pc(pr - 1) + ' más caro.')}">${$(r[2])}</td><td class="p-2.5 tw-ok" data-t="${twTp('Ahorro', $(r[2]) + ' − ' + $(r[1]) + ' = ' + $(r[2] - r[1]), 'Costo que se evita por actuar a tiempo.')}">${$(r[2] - r[1])}</td></tr>`).join('') : '<tr><td colspan="4" class="p-2.5 text-slate-400">Sin alertas activas: no hay costo de riesgo por falla.</td></tr>');
        }
        function twCostAcc(frac) { const g = twq('tcH'); if (!g) return; twCC += (+g.value || 0) * Math.max(0, frac) * twHps; }
        function twHistPush(r, t) {
            const cols = TW.ch.map(c => twLabel(c)); twHS = twHS || { cols, rows: [] };
            const row = [r.h]; TW.ch.forEach(c => row.push(+r.o[c].toFixed(3), +t.o[c].toFixed(3))); twHS.rows.push(row); if (twHS.rows.length > 20000) twHS.rows.shift();
        }

        // ===== Exportar a Excel =====
        async function twXls() {
            const msg = twq('tcXM'), say = t => { msg.textContent = t; };
            try {
                if (false) { say('No se pudo cargar el generador de Excel.'); return; }
                const a = twCP || { faults: [], wear: 0, wl: 'Piezas', frac: 0, h: 0, health: 100 }, v = id => +twq('tc' + id).value || 0;
                const H = v('H'), P = v('P'), D = v('D'), pl = v('a1') / 100, mu = v('a2'), pr = 1 + v('a3') / 100, ff = v('a4') / 100, fd = v('a5') / 100;
                const nm = TW.name + (twCtx ? ' · ' + twCtx.pn : '');
                const F = (f, x, z) => ({ t: 'n', f, v: x, z: z || '#,##0' }), N = (x, z) => ({ t: 'n', v: x, z: z || 'General' });
                const sup = [['Supuestos del modelo (edítalos: Resumen y Alertas se recalculan)'], ['Parámetro', 'Valor', 'Unidad', 'Descripción'], ['Costo de parada', N(H, '#,##0'), 'US$/h', 'Lo que deja de ganar la planta por hora detenida'], ['Repuestos del cambio de piezas', N(P, '#,##0'), 'US$', 'Piezas de desgaste e insumos del cambio'], ['Duración de la parada de mantención', N(D), 'h', 'Desmontaje, cambio, montaje y puesta en marcha'], ['Parada planificada: % del costo de parada', N(pl, '0%'), '%', 'Producción perdida en una parada coordinada'], ['Parada por falla: veces más larga', N(mu), 'x', 'Duración de la parada no planificada respecto a la planificada'], ['Repuesto por falla: sobrecosto', N(pr - 1, '0%'), '%', 'Sobrecosto del repuesto en una falla no planificada'], ['Falla puntual: fracción del repuesto', N(ff, '0%'), '%', 'Parte del repuesto que requiere una falla puntual'], ['Falla puntual: fracción de la duración', N(fd, '0%'), '%', 'Parte de la duración que requiere una falla puntual']];
                const S = 'Supuestos!', fp = `${S}B4*${S}B9+${S}B5*${S}B10*${S}B3*${S}B6`, fu = `${S}B4*${S}B9*(1+${S}B8)+${S}B5*${S}B10*${S}B7*${S}B3`, wp = `${S}B4+${S}B5*${S}B3*${S}B6`, wu = `${S}B4*(1+${S}B8)+${S}B5*${S}B7*${S}B3`;
                const pf = P * ff, df = D * fd, fpv = pf + df * H * pl, fuv = pf * pr + df * mu * H, wpv = P + D * H * pl, wuv = P * pr + D * mu * H;
                const al = [['Alerta', 'Tipo', 'Intervenir a tiempo (US$)', 'Esperar la falla (US$)', 'Ahorro (US$)']]; let sav = 0;
                a.faults.forEach(f => { const r = al.length + 1; sav += fuv - fpv; al.push([f, 'Falla detectada', F(fp, fpv), F(fu, fuv), F(`D${r}-C${r}`, fuv - fpv)]); });
                if (a.wear >= 70) { const r = al.length + 1; sav += wuv - wpv; al.push(['Desgaste de ' + a.wl.toLowerCase() + ' (' + a.wear.toFixed(0) + ' %)', 'Desgaste', F(wp, wpv), F(wu, wuv), F(`D${r}-C${r}`, wuv - wpv)]); }
                const nA = al.length - 1, tot = nA + 2, rr = nA + 3;
                al.push(['Ahorro potencial total', '', '', '', nA ? F(`SUM(E2:E${nA + 1})`, sav) : N(0, '#,##0')]);
                al.push(['Referencia: cambio de piezas de desgaste', 'Referencia', F(wp, wpv), F(wu, wuv), F(`D${rr}-C${rr}`, wuv - wpv)]);
                const rs = [['Exportación del gemelo digital'], ['Equipo', nm], ['Fecha', new Date().toLocaleString('es-CL')], ['Escala de tiempo', '1 s = ' + twHps + ' h'], ['Horas operadas', N(a.h, '#,##0')], ['Índice de salud (real)', N(a.health, '0')], ['Desgaste del real (%)', N(a.wear, '0.0')], ['Fracción de producción perdida', N(a.frac, '0.0%')], ['Pérdida de producción ahora (US$/h)', F('Supuestos!B3*B8', H * a.frac)], ['Pérdida acumulada por desvío (US$)', N(twCC, '#,##0')], ['Ahorro potencial por actuar a tiempo (US$)', F(`Alertas!E${tot}`, sav)]];
                const num = s => parseFloat(String(s).replace(/\./g, '').replace(',', '.').replace('%', '').replace('+', ''));
                const vr = [['Variable', 'Real', 'Gemelo', 'Δ', 'Δ %', 'Estado']];
                [...twq('tw-dtb').rows].forEach(r => { const c = [...r.cells].map(x => x.textContent.trim()); vr.push([c[0], parseFloat(c[1].replace(',', '.')), parseFloat(c[2].replace(',', '.')), parseFloat(c[3].replace(',', '.').replace('+', '')), parseFloat(c[4].replace(',', '.').replace('%', '').replace('+', '')) / 100, c[5]]); });
                const hr = []; if (twHS && twHS.rows.length) { const hd = ['Horas operadas']; twHS.cols.forEach(c => hd.push(c + ' - real', c + ' - gemelo')); hr.push(hd, ...twHS.rows); } else hr.push(['Sin historial: deja correr la simulación antes de exportar']);
                const wb = XLSX.utils.book_new();
                [['Resumen', rs, [46, 30]], ['Supuestos', sup, [46, 14, 8, 62]], ['Alertas', al, [46, 18, 24, 22, 18]], ['Variables', vr, [34, 12, 12, 12, 10, 10]], ['Historial', hr, [16].concat(Array(10).fill(28))]].forEach(([n, arr, w]) => { const ws = XLSX.utils.aoa_to_sheet(arr); ws['!cols'] = w.map(x => ({ wch: x })); XLSX.utils.book_append_sheet(wb, ws, n); });
                const buf = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }), slug = nm.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '_');
                const ok = await twDownload('Gemelo_' + slug + '_' + new Date().toISOString().slice(0, 10) + '.xlsx', new Uint8Array(buf), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
                say(ok ? 'Archivo generado.' : 'Descarga cancelada.');
            } catch (e) { say('No se pudo exportar (' + ((e && e.message) || 'error') + ').'); }
        }

        // ===== Datos reales de sensores (CSV) =====
        function twBase() { const iv = {}; TW.I.forEach(a => iv[a[0]] = a[5]); const f = k => TW.O.find(x => x[0] === k); return { p0: f('pw')[7](iv, 0), v0: f('vib')[7](iv, 0), al: f('vib')[6] }; }
        function twGenSample() {
            const B = twBase(), thr = Math.round(B.al * .7 * 2) / 2, degMax = (thr - B.v0) * 1.25, kv = B.v0 / B.p0 * .6;
            const n = 90 * 48, t0 = Date.now() - 90 * 864e5, rows = ['fecha;potencia_kW;vibracion_mm_s']; let s = 7;
            const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
            for (let i = 0; i < n; i++) {
                if (rnd() < .05) continue;
                const day = i / 48, p = B.p0 + B.p0 * .08 * Math.sin(day * 2 * Math.PI) + B.p0 * .05 * (rnd() - .5) + (day > 30 && day < 34 ? -B.p0 * .16 : 0), deg = day > 50 ? Math.pow((day - 50) / 40, 2) * degMax : 0, v = B.v0 + kv * (p - B.p0) + deg + .2 * (rnd() - .5);
                rows.push(new Date(t0 + i * 18e5).toISOString().slice(0, 16).replace('T', ' ') + ';' + p.toFixed(0) + ';' + v.toFixed(2).replace('.', ','));
            }
            return rows.join('\n');
        }
        function twParseCsv(txt) {
            const L = txt.split(/\r?\n/).filter(x => x.trim()); if (L.length < 21) throw new Error('se necesitan al menos 20 filas de datos.');
            const dl = L[0].includes(';') ? ';' : ',', H = L[0].toLowerCase().split(dl).map(x => x.trim()), ix = re => H.findIndex(hh => re.test(hh));
            const ti = ix(/fecha|time|hora|date/), pi = ix(/potencia|power|kw/), vi = ix(/vibr|mm\/s/);
            if (pi < 0 || vi < 0) throw new Error('no encontré columnas de potencia y vibración en el encabezado.');
            const num = s => parseFloat((/[.].*,/.test(s) ? String(s).replace(/[.]/g, '') : String(s)).replace(',', '.')), R = [];
            L.slice(1).forEach((l, k) => { const c = l.split(dl); const t = ti >= 0 && c[ti] && c[ti].trim() ? fechaCsv(c[ti]) : k * 36e5; const p = num(c[pi]), v = num(c[vi]); if (isFinite(p) && isFinite(v) && isFinite(t)) R.push([t, p, v]); });
            R.sort((a, b) => a[0] - b[0]); if (R.length < 20) throw new Error('quedaron muy pocos datos válidos.'); return R;
        }
        function twAnalyze(R, rp, al) {
            const n = R.length, t0 = R[0][0], H = R.map(r => (r[0] - t0) / 36e5), P = R.map(r => r[1]), V = R.map(r => r[2]), nb = Math.max(10, Math.floor(n * rp / 100));
            const lin = (x, y, i0, i1) => { const m = i1 - i0; let sx = 0, sy = 0, sxx = 0, sxy = 0; for (let i = i0; i < i1; i++) { sx += x[i]; sy += y[i]; sxx += x[i] * x[i]; sxy += x[i] * y[i]; } const d = m * sxx - sx * sx, b = d ? (m * sxy - sx * sy) / d : 0; return [(sy - b * sx) / m, b]; };
            const [a, b] = lin(P, V, 0, nb), E = P.map(p => a + b * p), res = V.map((v, i) => v - E[i]), sg = Math.sqrt(res.slice(0, nb).reduce((s, r) => s + r * r, 0) / nb) || .05, lam = .1, ucl = 3 * sg * Math.sqrt(lam / (2 - lam)), ew = [];
            res.forEach((r, i) => ew.push(i ? lam * r + (1 - lam) * ew[i - 1] : r));
            let ai = -1; for (let i = nb; i < n - 2; i++) if (ew[i] > ucl && ew[i + 1] > ucl && ew[i + 2] > ucl) { ai = i; break; }
            const w = Math.max(10, Math.floor(n * .2)), k = Math.max(5, Math.floor(n * .03)), mean = (x, i0, i1) => x.slice(i0, i1).reduce((s, v) => s + v, 0) / (i1 - i0), sl = lin(H, V, n - w, n)[1] * 24;
            const vNow = mean(V, n - k, n), dts = H.slice(1).map((hh, i) => hh - H[i]).sort((x, y) => x - y), med = dts[Math.floor(dts.length / 2)] || 0;
            return { n, H, P, V, E, ew, ucl, nb, ai, vNow, eNow: mean(E, n - k, n), pNow: mean(P, n - k, n), pBase: mean(P, 0, nb), sl, med, gaps: dts.filter(d => d > 3 * med).length, rul: vNow >= al ? 0 : sl > .002 ? (al - vNow) / sl : Infinity, t0 };
        }
        function twShowSens() {
            if (!twSD) return;
            const rp = twClamp(+twq('tw-sref').value || 25, 10, 60), al = +twq('tw-sal').value || 5, A = twAnalyze(twSD, rp, al), n = A.n;
            const ds = x => { const o = [], k = x.length / 60; for (let j = 0; j < 60; j++) { const s = Math.floor(j * k), e = Math.max(s + 1, Math.floor((j + 1) * k)); o.push(x.slice(s, e).reduce((p, q) => p + q, 0) / (e - s)); } return o; };
            const dH = ds(A.H), dd = x => new Date(x).toLocaleDateString('es-CL');
            const kk = (l, v, c) => `<div class="bg-slate-950 border border-slate-800 rounded-xl p-2.5"><span class="text-[10px] text-slate-400 uppercase block leading-tight">${l}</span><b class="text-sm font-mono ${c || 'text-slate-100'}">${v}</b></div>`;
            const pcP = (A.pNow - A.pBase) / A.pBase * 100, tl = A.med < 1 ? Math.round(A.med * 60) + ' min' : A.med.toFixed(1) + ' h', days = A.rul, dc = days === 0 ? 'tw-bad' : days < 30 ? 'tw-bad' : days < 90 ? 'tw-warn' : 'tw-ok';
            const D = [];
            if (A.ai >= 0) {
                D.push(['bad', `Desviación sostenida detectada el ${dd(A.t0 + A.H[A.ai] * 36e5)} (hace ${Math.round((A.H[n - 1] - A.H[A.ai]) / 24)} días): la vibración supera lo que corresponde a la potencia. Hoy mide ${A.vNow.toFixed(2)} mm/s y lo esperado es ${A.eNow.toFixed(2)} mm/s.`]);
                D.push([Math.abs(pcP) < 5 ? 'warn' : 'ok', Math.abs(pcP) < 5 ? `La potencia se mantiene estable (${pcP >= 0 ? '+' : ''}${pcP.toFixed(1)} % respecto a la referencia), así que el aumento no se explica por la carga: apunta a desgaste mecánico, por ejemplo el rodamiento del agitador (hipótesis a confirmar con una inspección).` : `La potencia también cambió ${pcP >= 0 ? '+' : ''}${pcP.toFixed(1)} % respecto a la referencia: parte del aumento puede deberse a mayor carga o fricción.`]);
            } else D.push(['ok', 'No hay desviación sostenida: la vibración se comporta como se espera para cada nivel de potencia.']);
            if (isFinite(days)) D.push([days < 30 ? 'bad' : days < 90 ? 'warn' : 'ok', days === 0 ? 'La vibración ya superó el umbral de alarma.' : `Con la tendencia actual (${(A.sl * 7 >= 0 ? '+' : '') + (A.sl * 7).toFixed(2)} mm/s por semana) llegaría al umbral de ${al} mm/s en unos ${Math.round(days)} días (${dd(A.t0 + A.H[n - 1] * 36e5 + days * 864e5)}).`]);
            if (A.ai >= 0 || days < 90) {
                const v = id => +(twq('tc' + id) || { value: 0 }).value || 0, H = v('H'), P = v('P'), Dd = v('D'), pl = v('a1') / 100, mu = v('a2'), pr = 1 + v('a3') / 100, ff = v('a4') / 100, fd = v('a5') / 100, pf = P * ff, df = Dd * fd, pn = pf + df * H * pl, un = pf * pr + df * mu * H, $ = x => 'US$ ' + Math.round(x).toLocaleString('es-CL');
                D.push(['warn', `Con los valores de la tarjeta de impacto económico: intervenir a tiempo cuesta ${$(pn)} y esperar la falla ${$(un)} (ahorro de ${$(un - pn)}).`]);
            }
            const lgd = (a, b) => `<span class="font-mono text-[10px] font-normal"><i class="not-italic" style="color:var(--tw-real)">━ ${a}</i> <i class="not-italic" style="color:var(--tw-twin)">┅ ${b}</i></span>`;
            setH(twq('tw-sout'), `<div class="grid grid-cols-2 lg:grid-cols-4 gap-3">${kk('Registros', n.toLocaleString('es-CL'))}${kk('Intervalo típico', tl)}${kk('Huecos en los datos', A.gaps, A.gaps > n * .1 ? 'tw-warn' : 'tw-ok')}${kk('Vibración hoy', A.vNow.toFixed(2) + ' mm/s', A.vNow >= al ? 'tw-bad' : '')}${kk('Esperada hoy', A.eNow.toFixed(2) + ' mm/s')}${kk('Tendencia', (A.sl * 7 >= 0 ? '+' : '') + (A.sl * 7).toFixed(2) + ' mm/s/sem', A.sl * 7 > .2 ? 'tw-warn' : 'tw-ok')}${kk('Días al umbral', isFinite(days) ? Math.round(days) : '—', isFinite(days) ? dc : 'tw-ok')}</div>
                <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
                  <div class="bg-slate-950 border border-slate-800 rounded-xl p-3"><h4 class="text-xs font-bold text-slate-200 flex justify-between"><span>Potencia (kW)</span>${lgd('Real', 'Promedio de referencia')}</h4><svg viewBox="0 0 340 160" id="tw-s0" class="w-full"></svg></div>
                  <div class="bg-slate-950 border border-slate-800 rounded-xl p-3"><h4 class="text-xs font-bold text-slate-200 flex justify-between"><span>Vibración (mm/s)</span>${lgd('Real', 'Esperada (gemelo)')}</h4><svg viewBox="0 0 340 160" id="tw-s1" class="w-full"></svg></div>
                  <div class="bg-slate-950 border border-slate-800 rounded-xl p-3"><h4 class="text-xs font-bold text-slate-200 flex justify-between"><span>Residuo suavizado (mm/s)</span>${lgd('Residuo', 'Límite de control')}</h4><svg viewBox="0 0 340 160" id="tw-s2" class="w-full"></svg></div></div>
                <ul class="space-y-2 text-xs mt-4">${D.map(x => `<li class="flex gap-2 items-start p-2 rounded-lg border border-slate-800 bg-slate-950"><span class="tw-chip ${x[0]} shrink-0">${x[0] === 'ok' ? 'OK' : x[0] === 'warn' ? 'Alerta' : 'Crítico'}</span><span class="text-slate-300">${x[1]}</span></li>`).join('')}</ul>`);
            const dP = ds(A.P);
            setH(twq('tw-s0'), twChart(dP, dP.map(() => A.pBase), dH, 0, 0)); setH(twq('tw-s1'), twChart(ds(A.V), ds(A.E), dH, al, 2)); setH(twq('tw-s2'), twChart(ds(A.ew), dP.map(() => A.ucl), dH, 0, 2));
        }
        function twRunSens(txt, label) {
            const m = twq('tw-smsg');
            try { twSD = twParseCsv(txt); m.textContent = 'Datos cargados: ' + label + ' (' + twSD.length.toLocaleString('es-CL') + ' registros válidos).'; twShowSens(); }
            catch (e) { twSD = null; setH(twq('tw-sout'), ''); m.textContent = 'No se pudo leer el archivo: ' + e.message; }
        }
        function twSensInit() {
            setH(twq('tw-sout'), ''); twq('tw-smsg').textContent = '';
            { const B = twBase(), sl = twq('tw-sal'); sl.min = Math.max(1, Math.round(B.v0 * 1.5)); sl.max = Math.ceil(B.al * 1.25); sl.value = Math.round(B.al * .7 * 2) / 2; twq('tw-sal-o').textContent = (+sl.value).toFixed(1).replace('.', ',') + ' mm/s'; }
            twq('tw-sload').onclick = () => twq('tw-sfile').click();
            twq('tw-sfile').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => twRunSens(String(r.result), f.name); r.onerror = () => { twq('tw-smsg').textContent = 'No se pudo leer el archivo.'; }; r.readAsText(f); e.target.value = ''; };
            twq('tw-sdemo').onclick = () => twRunSens(twGenSample(), 'datos de ejemplo');
            twq('tw-stpl').onclick = async () => { const ok = await twDownload('sensores_potencia_vibracion_ejemplo.csv', new TextEncoder().encode('\uFEFF' + twGenSample().split('\n').slice(0, 300).join('\n')), 'text/csv;charset=utf-8').catch(e => e.message); twq('tw-smsg').textContent = ok === true ? 'Ejemplo descargado.' : ok || 'Descarga cancelada.'; };
            const so = () => { twq('tw-sref-o').textContent = twq('tw-sref').value + ' %'; twq('tw-sal-o').textContent = (+twq('tw-sal').value).toFixed(1).replace('.', ',') + ' mm/s'; if (twSD) twShowSens(); };
            twq('tw-sref').oninput = so; twq('tw-sal').oninput = so;
            twRunSens(twGenSample(), 'datos de ejemplo'); }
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
