// Visual propio: tercer modo "inventario" (tabla de repuestos de la bodega con busqueda, filtros y seleccion por clic)
const fs = require('fs');
const F = (require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/visuals/FlotaInteractiva/');
let ts = fs.readFileSync(F + 'src/visual.ts', 'utf8');
if (ts.includes('renderInv')) { console.log('ya aplicado'); process.exit(0); }
const rep = (a, b) => { if (!ts.includes(a)) { console.log('NO ENCONTRADO (ts):', a.slice(0, 80)); process.exit(1); } ts = ts.replace(a, b); };

rep('contrato: boolean;\n    id: ISelectionId;', 'contrato: boolean;\n    sku: string; repuesto: string; equipo: string; panol: number; cd: number; ltp: number; lts: number; ltf: number;\n    id: ISelectionId;');
rep('private mode: "mapa" | "tabla" = "mapa";', 'private mode: "mapa" | "tabla" | "inventario" = "mapa";\n    private iq = "";\n    private iEq = "all";\n    private iSt = "all";\n    private ibody: HTMLElement | null = null;\n    private ifoot: HTMLElement | null = null;');
rep('this.mode = m === "tabla" ? "tabla" : "mapa";', 'this.mode = m === "tabla" ? "tabla" : m === "inventario" ? "inventario" : "mapa";');
rep('if (this.mode === "mapa") this.renderMap(); else this.renderTable();', 'if (this.mode === "mapa") this.renderMap(); else if (this.mode === "inventario") this.renderInv(); else this.renderTable();');
rep('contrato: bool(g(r, "contrato")),', 'contrato: bool(g(r, "contrato")),\n            sku: String(g(r, "sku")), repuesto: String(g(r, "repuesto")), equipo: String(g(r, "equipo")),\n            panol: num(g(r, "stockPanol")), cd: num(g(r, "stockCD")), ltp: num(g(r, "ltPanol")), lts: num(g(r, "ltCD")), ltf: num(g(r, "ltFab")),');
rep('out.sort((a, b) => a.tag.localeCompare(b.tag));', 'out.sort((a, b) => (a.tag || a.sku).localeCompare(b.tag || b.sku));');

const inv = `
    // ---------------------------------------------------------------- inventario de repuestos
    private renderInv(): void {
        if (this.builtMode !== "inventario") {
            this.builtMode = "inventario";
            this.root.className = "fls fls-tab fls-inv" + (this.light ? " light" : "");
            const eqs = [...new Set(this.rows.map(r => r.equipo))].sort();
            this.setHtml(this.root,
                \`<div class="ihead"><div class="ittl">▤ INVENTARIO CONSOLIDADO DE REPUESTOS</div><div class="bar2">\` +
                \`<input id="fls-iq" type="text" placeholder="Buscar repuesto, equipo, código..." />\` +
                \`<select id="fls-ieq"><option value="all">Todos los equipos</option>\${eqs.map(e => \`<option>\${esc(e)}</option>\`).join("")}</select>\` +
                \`<select id="fls-ist"><option value="all">Todo Stock</option><option value="pan">Con stock en pañol</option><option value="sinpan">Sin stock en pañol</option><option value="pedido">Bajo pedido</option></select></div></div>\` +
                \`<div class="ibanner"><span id="fls-ibn"></span><span class="chip2">Ver todo el catálogo</span></div>\` +
                \`<div class="scroll"><table><colgroup>\${[13, 30, 20, 12, 12, 13].map(w => \`<col style="width:\${w}%">\`).join("")}</colgroup><thead><tr>\${["Código Part Number", "Nombre Repuesto / Componente", "Equipo FLS Asociado", "Pañol Local", "CD Santiago", "Lead Time Fábrica"].map(h => \`<th>\${h}</th>\`).join("")}</tr></thead><tbody id="fls-ibody"></tbody></table></div>\` +
                \`<div class="foot" id="fls-ifoot"></div>\`);
            const qEl = this.root.querySelector("#fls-iq") as HTMLInputElement;
            const eEl = this.root.querySelector("#fls-ieq") as HTMLSelectElement;
            const sEl = this.root.querySelector("#fls-ist") as HTMLSelectElement;
            qEl.oninput = () => { this.iq = qEl.value.toLowerCase(); this.fillInv(); };
            eEl.onchange = () => { this.iEq = eEl.value; this.fillInv(); };
            sEl.onchange = () => { this.iSt = sEl.value; this.fillInv(); };
            this.ibody = this.root.querySelector("#fls-ibody");
            this.ifoot = this.root.querySelector("#fls-ifoot");
            this.root.onclick = (ev: MouseEvent) => {
                const tr = (ev.target as Element).closest("tr[data-i]") as HTMLElement | null;
                if (!tr) return;
                const r = this.rows[Number(tr.getAttribute("data-i"))];
                if (!r) return;
                const multi = ev.ctrlKey || ev.metaKey || ev.shiftKey;
                const sel = this.selMgr.getSelectionIds();
                const key = (r.id as any).getKey();
                const already = sel.length === 1 && (sel[0] as any).getKey() === key;
                if (already && !multi) { this.selMgr.clear().then(() => this.applySelection()); return; }
                this.selMgr.select(r.id, multi).then(() => this.applySelection());
            };
        }
        this.fillInv();
    }

    private fillInv(): void {
        if (!this.ibody || !this.ifoot) return;
        const list = this.rows.filter(r =>
            (this.iEq === "all" || r.equipo === this.iEq) &&
            (this.iSt === "all" || (this.iSt === "pan" && r.panol > 0) || (this.iSt === "sinpan" && r.panol === 0 && r.cd > 0) || (this.iSt === "pedido" && r.panol === 0 && r.cd === 0)) &&
            (!this.iq || (r.sku + " " + r.repuesto + " " + r.equipo).toLowerCase().includes(this.iq)));
        const html = list.map(r => {
            const cp = r.panol > 0 ? OK : "var(--mu2)";
            const cs = r.cd > 0 ? WARN : "var(--mu2)";
            const pill = (c: string, t: string) => \`<span class="pill mono" style="color:\${c};border-color:\${mix(c, 45)};background:\${mix(c, 14)}">\${t}</span>\`;
            return \`<tr data-i="\${r.i}"><td class="tag">\${esc(r.sku)}</td><td class="b">\${esc(r.repuesto)}</td><td class="muted">\${esc(r.equipo)}</td>\` +
                \`<td style="text-align:center">\${pill(cp, r.panol > 0 ? \`\${r.panol} un (\${r.ltp}d)\` : "0 un")}</td>\` +
                \`<td style="text-align:center">\${pill(cs, r.cd > 0 ? \`\${r.cd} un (\${r.lts}d)\` : "0 un")}</td>\` +
                \`<td class="mono" style="text-align:center">\${r.ltf} Días</td></tr>\`;
        }).join("");
        this.setHtml(this.ibody, html, true);
        const ibn = this.root.querySelector("#fls-ibn");
        if (ibn) ibn.textContent = "Equipo: " + (this.iEq === "all" ? "Todos los equipos" : this.iEq) + " — repuestos del catálogo asociados";
        this.setHtml(this.ifoot, \`<span>Mostrando \${list.length} de \${this.rows.length} SKUs registrados</span><span>Nodos: Pañol Faena &amp; Central FLS Santiago</span>\`);
        this.applySelection();
    }

    // ---------------------------------------------------------------- seleccion`;
rep('\n    // ---------------------------------------------------------------- seleccion', inv);
fs.writeFileSync(F + 'src/visual.ts', ts);

// capacidades: roles nuevos y modo nuevo
let c = fs.readFileSync(F + 'capabilities.json', 'utf8');
c = c.replace('{ "displayName": "Tema", "name": "tema", "kind": "Measure" }',
  '{ "displayName": "Tema", "name": "tema", "kind": "Measure" },\n' +
  ['sku:SKU', 'repuesto:Repuesto', 'equipo:Equipo', 'stockPanol:Stock pañol', 'stockCD:Stock CD', 'ltPanol:Lead time pañol', 'ltCD:Lead time CD', 'ltFab:Lead time fábrica']
    .map(x => { const [n, d] = x.split(':'); return `        { "displayName": "${d}", "name": "${n}", "kind": "Grouping" }`; }).join(',\n'));
c = c.replace('{ "for": { "in": "tema" } }',
  '{ "for": { "in": "tema" } },\n' + ['sku', 'repuesto', 'equipo', 'stockPanol', 'stockCD', 'ltPanol', 'ltCD', 'ltFab'].map(n => `                        { "for": { "in": "${n}" } }`).join(',\n'));
c = c.replace('{ "value": "tabla", "displayName": "Tabla de flota" }', '{ "value": "tabla", "displayName": "Tabla de flota" },\n                            { "value": "inventario", "displayName": "Inventario de repuestos" }');
fs.writeFileSync(F + 'capabilities.json', c);
let st = fs.readFileSync(F + 'src/settings.ts', 'utf8');
st = st.replace('{ value: "tabla", displayName: "Tabla de flota" }\n        ],', '{ value: "tabla", displayName: "Tabla de flota" },\n            { value: "inventario", displayName: "Inventario de repuestos" }\n        ],');
fs.writeFileSync(F + 'src/settings.ts', st);

// estilos del modo inventario (letras ya escaladas)
let l = fs.readFileSync(F + 'style/visual.less', 'utf8');
if (!l.includes('.fls-inv')) {
  l += `
.fls-inv { padding: 14px 16px 0 16px; }
.fls-inv .ihead { display: flex; justify-content: space-between; align-items: center; padding-bottom: 10px; border-bottom: 1px solid var(--bd); }
.fls-inv .ittl { font-weight: 800; font-size: 15.6px; letter-spacing: .03em; color: var(--tx); }
.fls-inv .bar2 { display: flex; gap: 8px; }
.fls-inv .bar2 input, .fls-inv .bar2 select { background: var(--in); color: var(--tx); border: 1px solid var(--bd); border-radius: 8px; padding: 6px 10px; font-size: 13.8px; outline: none; }
.fls-inv .bar2 input { width: 250px; }
.fls-inv .ibanner { display: flex; justify-content: space-between; align-items: center; margin: 12px 0; padding: 10px 14px; border-radius: 10px; border: 1px solid var(--bd); background: var(--in); font-size: 14.4px; font-weight: 700; color: var(--c); }
.fls-inv .chip2 { font-size: 12.6px; padding: 3px 10px; border-radius: 8px; border: 1px solid var(--act2b); background: var(--act2); color: var(--tx); }
.fls-inv .scroll { margin: 0; border: 1px solid var(--bd); border-radius: 12px; }
.fls-inv .foot { border-top: 0; padding: 10px 2px; }
`;
  fs.writeFileSync(F + 'style/visual.less', l);
}
const p = JSON.parse(fs.readFileSync(F + 'pbiviz.json', 'utf8'));
p.visual.version = '1.1.0.0'; p.version = '1.1.0.0';
fs.writeFileSync(F + 'pbiviz.json', JSON.stringify(p, null, 2));
console.log('ok');
