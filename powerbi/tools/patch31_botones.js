// Parche 31: habilita los botones de las tarjetas de Agenda, "Simular" de Base Instalada y "Simular en Predict+" de Bodegas. Se aplica una sola vez.
process.chdir(require('path').resolve(__dirname, '..').replace(/\\/g, '/'));
const fs = require('fs'); let f, s; const out = {};
const open = x => { f = x; s = (out[f] || fs.readFileSync(f, 'utf8')).replace(/\r\n/g, '\n'); }, save = () => { out[f] = s; };
const r = (a, b, n = 1) => { const k = s.split(a).length - 1; if (k !== n) throw new Error(f + ': hay ' + k + ' de ' + a.slice(0, 90)); s = s.split(a).join(b); };
const FI = 'visuals/FlotaInteractiva/';
if (fs.readFileSync('tools/build.js', 'utf8').includes("'eqsku'") || fs.readFileSync('tools/build.js', 'utf8').includes('botones_paginas')) { console.log('ya aplicado'); process.exit(0); }

open(FI + 'capabilities.json');
{ const j = JSON.parse(s); j.objects.vista.properties.modo.type.enumeration.push({ value: 'dia', displayName: 'Agenda: mantenciones del día' }, { value: 'eqsku', displayName: 'Bodegas: equipos del repuesto' }); s = JSON.stringify(j, null, 4); } save();
open(FI + 'src/settings.ts'); r('{ value: "agexp", displayName: "Agenda: exportar" },', '{ value: "agexp", displayName: "Agenda: exportar" },\n            { value: "dia", displayName: "Agenda: mantenciones del día" },\n            { value: "eqsku", displayName: "Bodegas: equipos del repuesto" },'); save();
open(FI + 'pbiviz.json'); r('1.18.0.0', '1.19.0.0', 2); save();

open(FI + 'src/visual.ts'); out[FI + 'src/visual.bak_v118.ts'] = s;
r('| "pronostico" | "agexp";', '| "pronostico" | "agexp" | "dia" | "eqsku";');
r('"pronostico", "agexp"].includes(m)', '"pronostico", "agexp", "dia", "eqsku"].includes(m)', 2);
r('        if (this.mode === "agexp") { this.renderAgExp(); return; }\n', '        if (this.mode === "agexp") { this.renderAgExp(); return; }\n        if (this.mode === "dia") { this.renderDia(dv); return; }\n        if (this.mode === "eqsku") { this.renderEqSku(); return; }\n');
r(`                // filtro breve en la hoja: la etiqueta de seguimiento lo recoge y lo publica; luego se retira
                this.pushTag(tag);
                window.clearTimeout(this.pickTimer);
                this.pickTimer = window.setTimeout(() => this.pushTag(""), 1500);
`, '                this.follow(tag);\n');
r('    // receptor: muestra el equipo seguido', `    // filtro breve en la hoja: la etiqueta de seguimiento lo recoge y lo publica; luego se retira
    private follow(tag: string): void {
        this.pushTag(tag);
        window.clearTimeout(this.pickTimer);
        this.pickTimer = window.setTimeout(() => this.pushTag(""), 1500);
    }

    // clic en un elemento con data-tag: ese equipo pasa a seguimiento
    private bindPick(): void {
        this.root.onclick = (ev: MouseEvent) => {
            const el = (ev.target as Element).closest("button[data-tag]") as HTMLButtonElement | null;
            if (!el) return;
            this.root.querySelectorAll("button[data-tag]").forEach(b => b.classList.remove("wait"));
            el.classList.add("wait");
            this.follow(el.getAttribute("data-tag") as string);
        };
    }

    // Agenda: mantenciones del día elegido (o del más próximo). Los botones nativos de salto van sobre la franja inferior
    private renderDia(dv: DataView | undefined): void {
        const t = dv && dv.table, si = t ? t.columns.findIndex(c => c.roles && c.roles["seg"]) : -1;
        const seg = t && t.rows && t.rows.length && si >= 0 ? String(t.rows[0][si] ?? "-") : "-";
        const d0 = this.rows.length ? this.rows[0].fecha : null;
        const day = d0 ? this.rows.filter(r => r.fecha && this.iso(r.fecha) === this.iso(d0)).sort((a, b) => a.tag.localeCompare(b.tag)) : [];
        const ttl = d0 ? d0.toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + " · " + day.length + (day.length === 1 ? " mantención" : " mantenciones") : "Sin mantenciones";
        const kv = (k: string, v: string): string => \`<div><span>\${k}</span><b>\${v}</b></div>\`;
        this.builtMode = "dia";
        this.root.className = "fls fls-dia" + (this.light ? " light" : "");
        this.setHtml(this.root, \`<h3>\${esc(ttl)}</h3><div class="scroll">\` + (day.length ? day.map(r => {
            const pc = this.prioCol(r.estado), on = r.tag === seg;
            return \`<article class="\${on ? "on" : ""}"><header><b class="tag">\${esc(r.tag)}</b><span class="pill" style="color:\${pc};border-color:\${pc}">\${esc(r.estado)}</span></header><div class="m">\${esc(r.modelo)}</div><div class="mu">\${esc(r.faena)}</div><p><span class="mu">Parte:</span> \${esc(r.componente)}</p>\` +
                \`<div class="g">\${kv("Duración", r.dur + " h")}\${kv("TR actual", r.tr + " %")}\${kv("Repuesto en", esc(r.nodo))}\${kv("Pedir antes del", r.atras ? "<i>YA</i>" : esc(this.fmtD(r.pedir)))}</div>\` +
                (on ? \`<div class="ok">✓ Equipo elegido</div>\` : \`<button type="button" data-tag="\${esc(r.tag)}">◎ Elegir este equipo</button>\`) + "</article>";
        }).join("") : \`<div class="mu">No hay mantenciones programadas con los filtros actuales.</div>\`) +
            \`</div><footer>\${seg !== "-" ? "Abrir <b>" + esc(seg) + "</b> en:" : "Elige un equipo y ábrelo en:"}</footer>\`);
        this.bindPick();
    }

    // Bodegas: equipos que usan el repuesto de la ficha (el primero si no hay uno elegido)
    private renderEqSku(): void {
        const sku = this.rows.reduce((m, r) => !m || r.sku < m ? r.sku : m, ""), L = this.rows.filter(r => r.sku === sku).sort((a, b) => a.tr - b.tr || a.tag.localeCompare(b.tag));
        const uno = this.rows.length === 1;
        this.builtMode = "eqsku";
        this.root.className = "fls fls-eqs" + (this.light ? " light" : "");
        this.setHtml(this.root, \`<h4><span>\${uno ? "Equipo elegido" : "Equipos con este repuesto · elige uno"}</span><span>\${L.length}\${L.length === 1 ? " equipo" : " equipos"}</span></h4><div class="scroll">\` + L.map(r => {
            const c = r.tr < 20 ? BAD : r.tr < 40 ? WARN : OK;
            return \`<button type="button" data-tag="\${esc(r.tag)}" class="\${uno ? "on" : ""}"\${uno ? " disabled" : ""}><b class="tag">\${uno ? "✓ " : ""}\${esc(r.tag)}</b><span>\${esc(r.faena)}</span><span class="pill" style="color:\${c};border-color:\${mix(c, 50)}">TR \${r.tr}%</span></button>\`;
        }).join("") + \`</div>\${uno ? "<small>Para ver los demás, quita el seguimiento con la ✕ de arriba.</small>" : ""}\`);
        this.bindPick();
    }

    // receptor: muestra el equipo seguido`);
// tabla de Base Instalada: hueco para el boton nativo y texto de la fila elegida
r('<td><span class="act">↗ Simular</span></td></tr>`', '<td><span class="act"><i>↗ Simular</i><u>✓ Elegido</u></span></td></tr>`');
r('this.root.className = "fls fls-tab" + (this.light ? " light" : "");', 'this.root.className = "fls fls-tab fls-flo" + (this.light ? " light" : "");');
save();

open(FI + 'style/visual.less');
s = s.replace(/\s*$/, '\n') + `
/* ---------- elegir equipo y saltar a otra hoja ---------- */
.fls-flo .bar { padding-right: 250px; }
.fls-flo .act i, .fls-flo .act u { font-style: normal; text-decoration: none; }
.fls-flo .act u, .fls-flo tr.sel .act i { display: none; }
.fls-flo tr.sel .act u { display: inline; }
.fls-flo tr.sel .act { color: var(--act); border-color: var(--act); }
.fls-dia { padding: 16px; font-size: 14px; }
.fls-dia h3 { margin: 0 0 12px; font-size: 16.8px; font-weight: 800; }
.fls-dia .scroll, .fls-eqs .scroll { flex: 1; min-height: 0; overflow-y: auto; }
.fls-dia article { border: 1px solid var(--bd); background: var(--in); border-radius: 12px; padding: 12px 14px; margin-bottom: 10px; }
.fls-dia article.on { border-color: var(--act); }
.fls-dia header { display: flex; justify-content: space-between; align-items: center; }
.fls-dia .tag, .fls-eqs .tag { font-family: Consolas, monospace; font-weight: 800; color: var(--c); font-size: 14.4px; }
.fls-dia .pill, .fls-eqs .pill { font-size: 12.6px; font-weight: 700; padding: 1px 10px; border-radius: 999px; border: 1px solid; }
.fls-dia .m { font-weight: 800; margin-top: 4px; }
.fls-dia .mu { color: var(--mu); }
.fls-dia p { margin: 8px 0 0; }
.fls-dia .g { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 8px 0 10px; font-family: Consolas, monospace; font-size: 13.2px; }
.fls-dia .g span { display: block; color: var(--mu); }
.fls-dia .g i { font-style: normal; color: var(--bad); font-weight: 800; }
.fls-dia article button { padding: 5px 14px; border-radius: 8px; border: 1px solid var(--act2b); background: var(--act2); color: var(--c); font: 700 13.2px "Segoe UI", Arial, sans-serif; cursor: pointer; }
.fls-dia article button:hover, .fls-eqs button:not([disabled]):hover { border-color: var(--c); }
.fls-dia button.wait, .fls-eqs button.wait { opacity: .55; }
.fls-dia .ok { color: var(--act); font-weight: 800; font-size: 13.2px; padding: 6px 0; }
.fls-dia footer { height: 70px; flex: none; border-top: 1px solid var(--bd); padding-top: 8px; color: var(--mu); font-size: 13.2px; }
.fls-dia footer b { color: var(--act); font-family: Consolas, monospace; }
.fls.fls-eqs { border: 0; border-radius: 0; }
.fls-eqs h4 { display: flex; justify-content: space-between; margin: 0 0 8px; font: 400 12.6px Consolas, monospace; letter-spacing: .04em; text-transform: uppercase; color: var(--mu); }
.fls-eqs button { display: grid; grid-template-columns: 1fr 1fr 1fr; align-items: center; width: 100%; padding: 9px 12px; margin-bottom: 6px; border-radius: 10px; border: 1px solid var(--bd); background: var(--in); color: var(--mu); font: 400 14px "Segoe UI", Arial, sans-serif; cursor: pointer; }
.fls-eqs button .tag { text-align: left; } .fls-eqs button .pill { justify-self: end; font-family: Consolas, monospace; }
.fls-eqs button.on { border-color: var(--act); cursor: default; }
.fls-eqs small { color: var(--mu); font-size: 12.6px; }
`; save();

// ---- informe
open('tools/build.js');
// medidas
r("// estado del sistema centrado\n", `// boton de salto: se enciende cuando hay un equipo elegido
for (const p of ['Fill', 'Line', 'Text', 'Hover']) add('Btn go ' + p, \`IF(HASONEVALUE(Flota[Tag]), [Btn primary \${p}], [Btn tab \${p}])\`, 'Tema');
add('Btn Simular Texto', \`IF(HASONEVALUE(Flota[Tag]), "↗ Simular " & VALUES(Flota[Tag]), "Elige un equipo")\`, 'Tema');
add('Btn Simular SKU Texto', \`IF(HASONEVALUE(Flota[Tag]), "↗ SIMULAR EN PREDICT+ · " & VALUES(Flota[Tag]) & " (TR " & SELECTEDVALUE(Flota[TRPct]) & "%)", "Elige un equipo de la lista para simular")\`, 'Tema');
// equipo en seguimiento para la Agenda (solo con filas de Agenda, si no Power BI inventa combinaciones)
add('Tema Ag Equipo', \`IF(COUNTROWS(Agenda) > 0, IF(HASONEVALUE(Flota[Tag]), VALUES(Flota[Tag]), "-"))\`, 'Tema');

// estado del sistema centrado
`);
// Agenda: el panel del dia pasa al visual propio
{ const a = "// panel del dia: toma la fecha seleccionada", b = "// ================= PAGINA · SIMULADOR PREDICT+"; const i = s.indexOf(a), j = s.indexOf(b); if (i < 0 || j < i) throw new Error('panel dia'); s = s.slice(0, i) + s.slice(j); }
r("        withName(htmlVisual('HTML Agenda Día', 1310, 430, 600, 720, 5), P3.dia),\n", `        withName(padd(customV('dia', 1310, 430, 600, 720, 5, { ...CV_FIELDS_AG, seg: ['_Medidas', 'Tema Ag Equipo', 'M'] }), 0, 0, 0, 0), P3.dia),
        // saltos sobre la franja inferior del panel del dia
        ...[['☰ Ver equipo', PG.p1], ['↗ Simular', PG.simu], ['▤ Bodega', PG.p2], ['∿ Pronóstico', PG.pro]].map(([t, pg], i) => btn(t, 1326 + i * 143, 1102, 135, 34, 50 + i, { size: 9, radius: 10, bold: true, page: pg, key: 'go' })),
`);
// Bodegas: la lista de equipos y el boton salen de la ficha HTML
{ const a = "${q(`<div style='display:flex;justify-content:space-between;font-family:Consolas,monospace;font-size:10px;letter-spacing:.1em;color:${M};margin:4px 0 8px'><span>EQUIPOS CON ESTE REPUESTO", b = "↗ SIMULAR EN PREDICT+ · `)} & tagP & \" (TR \" & trP & \"%)\" & ${q(`</div></div>`)}\n`);";
  const i = s.indexOf(a), j = s.indexOf(b); if (i < 0 || j < i) throw new Error('ficha sku');
  s = s.slice(0, i) + "${q(`<div style='font-size:11px;color:${M}'>`)} & ordTxt & ${q(`</div></div>`)}\n`);" + s.slice(j + b.length); }
{ const a = "VAR flota = FILTER(ALL(Flota), Flota[Repuesto_Key] = pk)\nVAR nEq", i = s.indexOf(a), j = s.indexOf('VAR ordenes = ', i); if (i < 0 || j < i) throw new Error('vars sku'); s = s.slice(0, i) + s.slice(j); }
// marcadores: los nuevos visuales de Bodegas se ocultan con la vista de flujo
r("targetVisualNames: [...P2_GA, ...P2_GB]", "targetVisualNames: [...P2_GA, ...P2_NEW, ...P2_GB]"); r("    ...P2_GA.map(id => [id, vis(!showA)]),", "    ...[...P2_GA, ...P2_NEW].map(id => [id, vis(!showA)]),");
r("const vistaBm = (name, label, showA)", "const BP = require('./botones_paginas.js'), P2_NEW = [BP.ID.eqSku, BP.ID.simP2];\nconst vistaBm = (name, label, showA)");
r("require('./patch27_seguimiento.js');", "BP(btn, customV);\nrequire('./patch27_seguimiento.js');");
save();
// Agenda y Bodegas: la etiqueta tambien publica el equipo elegido en la hoja
open('tools/patch27_seguimiento.js');
r("put(P2, visual('7f7f7f7f7f7f7f7f7f01', 'syncrx',", "put(P2, visual('7f7f7f7f7f7f7f7f7f01', 'syncrt',");
r("visual('7f7f7f7f7f7f7f7f7f05', 'syncrx',", "visual('7f7f7f7f7f7f7f7f7f05', 'syncrt',");
save();
for (const k in out) fs.writeFileSync(k, out[k]);
console.log('ok', Object.keys(out).length);
