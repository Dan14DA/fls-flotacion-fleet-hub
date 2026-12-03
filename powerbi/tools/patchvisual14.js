// Visual v1.14: seguimiento de equipo entre hojas.
// synctx (Base Instalada, invisible) -> grupo de sincronizacion 'Equipo' -> syncrx (etiqueta en Bodegas y Simulador).
// Power BI solo sincroniza visuales con UN campo (las medidas cuentan): por eso ambos llevan solo Flota[Tag].
const fs = require('fs');
const F = (require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/visuals/FlotaInteractiva/');
let ts = fs.readFileSync(F + 'src/visual.ts', 'utf8').replace(/\r\n/g, '\n');
if (ts.includes('renderSyncTx')) { console.log('ya aplicado'); process.exit(0); }
const orig = ts;
const die = (...a) => { console.log('ERROR', ...a); process.exit(1); };
const rep = (a, b, n = 1) => { const k = ts.split(a).length - 1; if (k !== n) die('esperaba', n, 'hay', k, ':', a.slice(0, 80)); ts = ts.split(a).join(b); };
const cut = (a, b, txt) => { const i = ts.indexOf(a), j = ts.indexOf(b, i); if (i < 0 || j < 0) die('corte', a.slice(0, 60)); ts = ts.slice(0, i) + txt + ts.slice(j); };

rep('"sensores" | "syncrx";', '"sensores" | "syncrx" | "synctx";');
rep('"sensores", "syncrx"].includes(m)', '"sensores", "syncrx", "synctx"].includes(m)', 2);
cut('        if (this.mode === "syncrx") {', '        if (this.mode === "sensores") {',
  '        if (this.mode === "synctx") { this.renderSyncTx(options); return; }\n        if (this.mode === "syncrx") { this.renderSyncRx(options); return; }\n');

// una seleccion propia que ya no existe en los datos (la quito un filtro de fuera) se suelta: si no, ambos filtros se anulan
rep('        if (this.selKeys.size === 0) this.rowCache = this.rows;',
  `        if ((this.mode === "inventario" || this.mode === "tabla") && this.selKeys.size && !this.rows.some(r => this.selKeys.has((r.id as any).getKey()))) { this.selKeys.clear(); this.applySelFilter(); }
        if (this.selKeys.size === 0) this.rowCache = this.rows;`);

// la tabla vuelve a filtrar solo el tag (la relacion Flota-DimRepuesto ya filtra en ambos sentidos)
cut('        if (m === "tabla") {\n            const parts', '        this.host.applyJsonFilter(fl as any, "general", "filter", 0 as any);', '');

// simulador: obedecer al equipo seguido
rep('if (this.mode === "simctl") { this.renderSimCtl();', 'if (this.mode === "simctl") { this.renderSimCtl(true);');
rep('    private renderSimCtl(): void {', '    private renderSimCtl(fromData = false): void {');
cut('        const eqNow = new Set(this.rows.map(r => r.equipo));', '        this.rows.forEach(r => { const s = this.eqParts.get(r.equipo)',
  `        // si lo elegido ya no esta en los datos, lo quito un filtro de fuera (equipo seguido): tomar el nuevo
        let ext = false;
        if (fromData && this.sEq && !this.rows.some(r => r.equipo === this.sEq && r.repuesto === this.sRp)) { ext = true; this.sEq = ""; this.sRp = ""; this.sSig = ""; this.eqParts = new Map(); }
        else if (fromData && this.rows.length > 1) this.eqParts = new Map();
`);
rep('        const sig = eqs.join("|") + "#" + this.sEq', '        if (ext) this.simApply();\n        const sig = eqs.join("|") + "#" + this.sEq');

rep('    private dbgSel(', `    // ---------------------------------------------------------------- seguimiento de un equipo entre hojas
    private txLast: string | null = null;

    private tagFilter(options: VisualUpdateOptions): string {
        const jf: any[] = ((options as any).jsonFilters || []) as any[];
        const f = jf.find(x => x && x.target && x.target.column === "Tag" && x.values && x.values.length === 1);
        return f ? String(f.values[0]) : "";
    }

    // emisor: si la hoja quedo filtrada a un solo equipo, lo publica; si no, lo retira
    private renderSyncTx(options: VisualUpdateOptions): void {
        this.builtMode = "synctx";
        this.root.className = "fls fls-rx";
        const want = this.rows.length === 1 ? this.rows[0].tag : "";
        if (want === this.txLast) return;
        this.txLast = want;
        if (want !== this.tagFilter(options)) this.pushTag(want);
    }

    private pushTag(tag: string): void {
        if (tag) this.host.applyJsonFilter(this.basicF("Flota", "Tag", tag), "general", "filter", 0 as any);
        else this.host.applyJsonFilter(null as any, "general", "filter", 1 as any);
    }

    // receptor: muestra el equipo seguido y permite soltarlo
    private renderSyncRx(options: VisualUpdateOptions): void {
        this.builtMode = "syncrx";
        this.root.className = "fls fls-rx";
        const tag = this.tagFilter(options);
        this.setHtml(this.root, tag
            ? \`<div class="rx on"><span>◎ Siguiendo:</span><b>\${esc(tag)}</b><button type="button" title="Dejar de seguir este equipo">✕</button></div>\`
            : \`<div class="rx"><span>◎ Sin equipo en seguimiento · elígelo en Base Instalada</span></div>\`);
        const b = this.root.querySelector("button");
        if (b) b.onclick = () => this.pushTag("");
    }

    private dbgSel(`);

const c = JSON.parse(fs.readFileSync(F + 'capabilities.json', 'utf8'));
c.objects.vista.properties.modo.type.enumeration.push({ value: 'synctx', displayName: 'Emisor de equipo en seguimiento' });
const st = fs.readFileSync(F + 'src/settings.ts', 'utf8');
const s0 = '{ value: "syncrx", displayName: "Receptor de filtro sincronizado" }';
if (!st.includes(s0)) die('settings');

fs.writeFileSync(F + 'src/visual.bak_v1131.ts', orig);
fs.writeFileSync(F + 'src/visual.ts', ts);
fs.writeFileSync(F + 'capabilities.json', JSON.stringify(c, null, 4));
fs.writeFileSync(F + 'src/settings.ts', st.replace(s0, s0 + ',\n            { value: "synctx", displayName: "Emisor de equipo en seguimiento" }'));
fs.appendFileSync(F + 'style/visual.less', `
.fls-rx .rx { margin: auto 0; display: inline-flex; align-self: flex-start; align-items: center; gap: 8px; padding: 6px 14px; border-radius: 999px; border: 1px solid #475569; color: #94a3b8; font-size: 13.2px; white-space: nowrap; }
.fls-rx .rx.on { border-color: #fbbf24; color: #fbbf24; background: #2a2410; }
.fls-rx .rx b { font-family: Consolas, monospace; font-size: 15px; color: #fff; }
.fls-rx .rx button { border: 0; background: transparent; color: #fbbf24; font-size: 14px; font-weight: 800; cursor: pointer; padding: 0 2px; }
`);
const pj = JSON.parse(fs.readFileSync(F + 'pbiviz.json', 'utf8'));
pj.visual.version = '1.14.0.0'; pj.version = '1.14.0.0';
fs.writeFileSync(F + 'pbiviz.json', JSON.stringify(pj, null, 2));
console.log('ok');
