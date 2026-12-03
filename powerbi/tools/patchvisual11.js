// Visual v1.11: la seleccion por clic ya no usa el SelectionManager (Desktop no la propaga) sino un filtro JSON sobre la clave de la fila
const fs = require('fs');
const F = 'visuals/FlotaInteractiva/';
let ts = fs.readFileSync(F + 'src/visual.ts', 'utf8');
if (ts.includes('applySelFilter')) { console.log('ya aplicado'); process.exit(0); }
fs.writeFileSync(F + 'src/visual.bak_v1101.ts', ts);
const rep = (a, b) => { if (!ts.includes(a)) { console.log('NO ENCONTRADO:', a.slice(0, 80)); process.exit(1); } ts = ts.replace(a, b); };
rep('    id: ISelectionId;\n}', '    id: ISelectionId;\n    agId: string;\n}');
rep('id: this.host.createSelectionIdBuilder().withTable(t, i).createSelectionId(),', 'id: undefined as any, agId: String(g(r, "agId")),');
rep('        out.forEach((r, k) => { r.i = k; });', '        out.forEach((r, k) => { r.i = k; const key = r.agId || r.tag || r.sku; r.id = { getKey: () => key } as any; });');
rep('    private selMgr: ISelectionManager;', '    private selMgr: any;\n    private selKeys = new Set<string>();\n    private rowCache: Row[] = [];');
rep('this.selMgr = this.host.createSelectionManager();', 'this.selMgr = this.makeSel();');
rep('        this.selMgr.registerOnSelectCallback(() => this.applySelection());\n', '');
rep('        this.rows = this.parse(dv);\n', '        this.rows = this.parse(dv);\n        if (this.selKeys.size === 0) this.rowCache = this.rows; else if (this.rowCache.length > this.rows.length) this.rows = this.rowCache;\n');
const i0 = ts.indexOf('    private dbgSel(ids: any, multi: boolean): any {');
const i1 = ts.indexOf('    private renderFiltros(): void {');
if (i0 < 0 || i1 < i0) { console.log('dbgSel'); process.exit(1); }
ts = ts.slice(0, i0) + `    private dbgSel(ids: any, multi: boolean): any { return this.selMgr.select(ids, multi); }

    private makeSel(): any {
        return {
            getSelectionIds: () => [...this.selKeys].map(k => ({ getKey: () => k })),
            select: (ids: any, multi: boolean) => {
                const a = Array.isArray(ids) ? ids : [ids];
                if (!multi) this.selKeys.clear();
                a.forEach((i: any) => { const k = i.getKey(); if (multi && this.selKeys.has(k)) this.selKeys.delete(k); else this.selKeys.add(k); });
                this.applySelFilter();
                return Promise.resolve();
            },
            clear: () => { this.selKeys.clear(); this.applySelFilter(); return Promise.resolve(); },
            registerOnSelectCallback: () => undefined
        };
    }

    private applySelFilter(): void {
        const m = this.mode, keys = [...this.selKeys];
        const ag = m === "calendario" || m === "meses" || m === "programa";
        const tbl = m === "inventario" ? "Bodega" : ag ? "Agenda" : "Flota";
        const col = m === "inventario" ? "SKU" : ag ? "AgendaId" : "Tag";
        if (!keys.length) { this.host.applyJsonFilter(null as any, "general", "filter", 1 as any); return; }
        const f = { $schema: "ht" + "tp://powerbi.com/product/schema#basic", target: { table: tbl, column: col }, filterType: 1, operator: "In", values: ag ? keys.map(Number) : keys };
        this.host.applyJsonFilter(f as any, "general", "filter", 0 as any);
    }

` + ts.slice(i1);
fs.writeFileSync(F + 'src/visual.ts', ts);
let c = JSON.parse(fs.readFileSync(F + 'capabilities.json', 'utf8'));
c.dataRoles.push({ displayName: 'Id de fila (agenda)', name: 'agId', kind: 'Grouping' });
c.dataViewMappings[0].table.rows.select.push({ for: { in: 'agId' } });
fs.writeFileSync(F + 'capabilities.json', JSON.stringify(c, null, 4));
const pj = JSON.parse(fs.readFileSync(F + 'pbiviz.json', 'utf8')); pj.visual.version = '1.11.0.0'; pj.version = '1.11.0.0'; fs.writeFileSync(F + 'pbiviz.json', JSON.stringify(pj, null, 2));
let b = fs.readFileSync('tools/build.js', 'utf8');
if (!b.includes("agId: ['Agenda', 'AgendaId']")) { b = b.replace("const CV_FIELDS_AG = { tag: ['Agenda', 'Tag'],", "const CV_FIELDS_AG = { agId: ['Agenda', 'AgendaId'], tag: ['Agenda', 'Tag'],"); fs.writeFileSync('tools/build.js', b); }
console.log('ok', b.includes("agId: ['Agenda'"));
