// Visual v1.12: cache solo cuando el filtro es propio, filtro de repuesto desde la tabla de flota, receptor de sincronizacion entre hojas, simulador que obedece filtros externos
const fs = require('fs');
const F = 'visuals/FlotaInteractiva/';
let ts = fs.readFileSync(F + 'src/visual.ts', 'utf8');
if (ts.includes('"syncrx"')) { console.log('ya aplicado'); process.exit(0); }
fs.writeFileSync(F + 'src/visual.bak_v111.ts', ts);
const rep = (a, b, all) => { if (!ts.includes(a)) { console.log('NO ENCONTRADO:', a.slice(0, 80)); process.exit(1); } ts = all ? ts.split(a).join(b) : ts.replace(a, b); };
// modo receptor
rep('"simall" | "sensores";', '"simall" | "sensores" | "syncrx";');
rep('"simall", "sensores"].includes(m) ? m : "mapa")', '"simall", "sensores", "syncrx"].includes(m) ? m : "mapa")');
rep('"simall", "sensores"].includes(m);', '"simall", "sensores", "syncrx"].includes(m);');
rep('        if (this.mode === "sensores") {', '        if (this.mode === "syncrx") { this.builtMode = "syncrx"; this.root.className = "fls fls-rx"; return; }\n        if (this.mode === "sensores") {');
// cache: solo si el filtro propio explica la reduccion (todas las filas entrantes estan dentro de la seleccion propia)
rep('if (this.selKeys.size === 0) this.rowCache = this.rows; else if (this.rowCache.length > this.rows.length) this.rows = this.rowCache;',
  'if (this.selKeys.size === 0) this.rowCache = this.rows; else if (this.rowCache.length > this.rows.length && this.rows.every(r => this.selKeys.has((r.id as any).getKey()))) this.rows = this.rowCache;');
// tabla: ademas del tag, filtra el repuesto (para que la ficha logistica/simulador sigan al equipo)
rep('        const f = { $schema: "ht" + "tp://powerbi.com/product/schema#basic", target: { table: tbl, column: col }, filterType: 1, operator: "In", values: ag ? keys.map(Number) : keys };\n        this.host.applyJsonFilter(f as any, "general", "filter", 0 as any);',
  `        const sch = "ht" + "tp://powerbi.com/product/schema#basic";
        const fl: any[] = [{ $schema: sch, target: { table: tbl, column: col }, filterType: 1, operator: "In", values: ag ? keys.map(Number) : keys }];
        if (m === "tabla") {
            const parts = [...new Set(this.rowCache.concat(this.rows).filter(r => this.selKeys.has((r.id as any).getKey())).map(r => r.componente).filter(Boolean))];
            if (parts.length) fl.push({ $schema: sch, target: { table: "DimRepuesto", column: "Repuesto" }, filterType: 1, operator: "In", values: parts });
        }
        this.host.applyJsonFilter(fl as any, "general", "filter", 0 as any);`);
// simctl: obedecer filtros externos
rep('        this.rows.forEach(r => { const s = this.eqParts.get(r.equipo) || new Set<string>(); s.add(r.repuesto); this.eqParts.set(r.equipo, s); });',
  `        const eqNow = new Set(this.rows.map(r => r.equipo));
        if (!this.rows.length && this.sEq) { this.sEq = ""; this.sRp = ""; this.eqParts = new Map(); this.sSig = ""; this.pushFilters([]); return; }
        if (this.rows.length && (eqNow.size > 1 || !eqNow.has(this.sEq))) { this.eqParts = new Map(); if (!eqNow.has(this.sEq)) { this.sEq = ""; this.sRp = ""; this.sSig = ""; } }
        this.rows.forEach(r => { const s = this.eqParts.get(r.equipo) || new Set<string>(); s.add(r.repuesto); this.eqParts.set(r.equipo, s); });`);
fs.writeFileSync(F + 'src/visual.ts', ts);
let c = JSON.parse(fs.readFileSync(F + 'capabilities.json', 'utf8'));
c.supportsSynchronizingFilterState = true;
const en = c.objects.vista.properties.modo.type.enumeration; en.push({ value: 'syncrx', displayName: 'Receptor de filtro sincronizado' });
fs.writeFileSync(F + 'capabilities.json', JSON.stringify(c, null, 4));
let st = fs.readFileSync(F + 'src/settings.ts', 'utf8');
st = st.replace('{ value: "sensores", displayName: "Dashboard de sensores" }', '{ value: "sensores", displayName: "Dashboard de sensores" },\n            { value: "syncrx", displayName: "Receptor de filtro sincronizado" }'); fs.writeFileSync(F + 'src/settings.ts', st);
fs.appendFileSync(F + 'style/visual.less', '\n.fls-rx { background: transparent; border: 0; }\n');
const pj = JSON.parse(fs.readFileSync(F + 'pbiviz.json', 'utf8')); pj.visual.version = '1.12.0.0'; pj.version = '1.12.0.0'; fs.writeFileSync(F + 'pbiviz.json', JSON.stringify(pj, null, 2));
console.log('ok');
