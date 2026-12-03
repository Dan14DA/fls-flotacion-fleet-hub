// Visual v1.16: al quitar el seguimiento en cualquier hoja, Base Instalada suelta la fila elegida.
// Cadena en p1 (los visuales no pueden hablarse, solo filtrarse): emisor (synctx) nota que el seguimiento se borro afuera y publica "·" -> limpiador (synccl) queda sin filas
// y filtra la tabla con "·" -> la tabla queda sin filas y suelta su seleccion -> el emisor ve toda la flota y publica vacio -> el limpiador retira su filtro.
const fs = require('fs');
const F = (require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/visuals/FlotaInteractiva/');
let ts = fs.readFileSync(F + 'src/visual.ts', 'utf8').replace(/\r\n/g, '\n');
if (ts.includes('"synccl"')) { console.log('ya aplicado'); process.exit(0); }
const orig = ts;
const rep = (a, b, n = 1) => { const k = ts.split(a).length - 1; if (k !== n) { console.log('ERROR esperaba', n, 'hay', k, a.slice(0, 80)); process.exit(1); } ts = ts.split(a).join(b); };
rep('"syncrt" | "pronostico"', '"syncrt" | "synccl" | "pronostico"');
rep('"syncrt", "pronostico"].includes(m)', '"syncrt", "synccl", "pronostico"].includes(m)', 2);
rep('        if ((this.mode === "inventario" || this.mode === "tabla") && this.selKeys.size && !this.rows.some',
  '        if (this.mode === "tabla" && this.selKeys.size && !this.rows.length) { this.selKeys.clear(); this.applySelFilter(); return; }\n        if ((this.mode === "inventario" || this.mode === "tabla") && this.selKeys.size && !this.rows.some');
rep('        if (this.mode === "synctx") { this.renderSyncTx(options); return; }', '        if (this.mode === "synctx") { this.renderSyncTx(options); return; }\n        if (this.mode === "synccl") { this.renderSyncCl(options); return; }');
rep(`        if (want === this.txLast) return;
        this.txLast = want;
        if (want !== this.tagFilter(options)) this.pushTag(want);
    }
`, `        const cur = this.tagFilter(options), nuevo = want !== this.txLast;
        this.txCur = cur; this.txWant = want;
        if (want && cur === want) this.txSeen = want;
        // fila elegida pero sin seguimiento publicado: recien abierta la hoja, o ya publicado y borrado despues con la ✕
        if (want && !cur && (this.txLast === null || (!nuevo && this.txSeen === want))) {
            this.txLast = want;
            window.clearTimeout(this.txTimer);
            this.txTimer = window.setTimeout(() => {
                if (this.txWant !== want || this.txCur) return;
                this.txSeen = "";
                this.pushTag(NADIE);
                this.txTimer = window.setTimeout(() => this.pushTag(""), 3000); // por si la tabla no tenia seleccion
            }, 500);
            return;
        }
        if (!nuevo) return;
        this.txLast = want;
        window.clearTimeout(this.txTimer);
        if (want !== cur) this.pushTag(want);
    }
    private txCur = "";
    private txWant = "";
    private txSeen = "";
    private txTimer: number | undefined;

    private renderSyncCl(options: VisualUpdateOptions): void {
        this.builtMode = "synccl";
        this.root.className = "fls fls-rx";
        const cur = this.tagFilter(options);
        if (!this.rows.length && !cur) this.pushTag(NADIE); else if (this.rows.length && cur) this.pushTag("");
    }
`);
rep('        const tag = this.tagFilter(options);\n        this.setHtml(this.root, tag', '        const tf = this.tagFilter(options), tag = tf === NADIE ? "" : tf;\n        this.setHtml(this.root, tag');
rep('type Mode = ', '// valor que no es de ningun equipo: pide soltar la seleccion de Base Instalada\nconst NADIE = "·";\n\ntype Mode = ');
rep('        window.clearTimeout(this.pickTimer);\n', '        window.clearTimeout(this.pickTimer);\n        window.clearTimeout(this.txTimer);\n', ts.split('        window.clearTimeout(this.pickTimer);\n').length - 1);
const c = JSON.parse(fs.readFileSync(F + 'capabilities.json', 'utf8'));
c.objects.vista.properties.modo.type.enumeration.push({ value: 'synccl', displayName: 'Limpiador de selección' });
let st = fs.readFileSync(F + 'src/settings.ts', 'utf8'); const s0 = '{ value: "synctx", displayName: "Emisor de equipo en seguimiento" }';
fs.writeFileSync(F + 'src/visual.bak_v115.ts', orig); fs.writeFileSync(F + 'src/visual.ts', ts);
fs.writeFileSync(F + 'capabilities.json', JSON.stringify(c, null, 4));
fs.writeFileSync(F + 'src/settings.ts', st.replace(s0, s0 + ',\n            { value: "synccl", displayName: "Limpiador de selección" }'));
const pj = JSON.parse(fs.readFileSync(F + 'pbiviz.json', 'utf8')); pj.visual.version = pj.version = '1.16.0.0'; fs.writeFileSync(F + 'pbiviz.json', JSON.stringify(pj, null, 2));
console.log('ok');
