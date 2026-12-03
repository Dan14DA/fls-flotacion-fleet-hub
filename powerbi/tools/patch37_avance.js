// Parche 37: Simulador: la simulacion vuelve a 0 al cambiar de equipo o repuesto y al abrir la hoja; la animacion espera a que Power BI termine cada cuadro. Se aplica una vez.
const fs = require('fs'), R = __dirname + '/../';
const go = (f, L) => { let s = fs.readFileSync(R + f, 'utf8').replace(/\r\n/g, '\n'); for (const [a, b, n = 1] of L) { if (s.split(a).length !== n + 1) throw new Error(f + ': hay ' + (s.split(a).length - 1) + ' de ' + a.slice(0, 80)); s = s.split(a).join(b); } return () => fs.writeFileSync(R + f, s); };
if (fs.readFileSync(R + 'tools/build.js', 'utf8').includes('Tema Sim Equipo')) { console.log('ya aplicado'); process.exit(0); }
const w = [go('visuals/FlotaInteractiva/src/visual.ts', [
  ['if (sp > 0) this.simSpan = sp; this.renderSimAll();', 'if (sp > 0) this.simSpan = sp; this.simEquipo(this.segOf(dv), options); this.renderSimAll();'],
  ['    private renderSimAll(): void {', `    private simKey = "";
    private aWait = 0;
    private aLast = 0;
    // otro equipo o repuesto (o la hoja recien abierta): la simulacion parte de 0
    private simEquipo(key: string, options: VisualUpdateOptions): void {
        this.aWait = 0;
        if (key === "-" || key === this.simKey) return;
        const jf: any[] = ((options as any).jsonFilters || []) as any[], v = (c: string): number | undefined => { const f = jf.find(x => x && x.target && x.target.column === c && x.values && x.values.length === 1); return f ? Number(f.values[0]) : undefined; };
        if (!this.simKey) { this.pAbr = v("Abrasividad") || this.pAbr; this.pCar = v("Carga") || this.pCar; this.slSent = this.pAbr + "|" + this.pCar; }
        this.simKey = key;
        const quedo = this.aPct > 0 || (v("Avance") || 0) > 0;
        this.animStop();
        this.aPct = 0;
        if (quedo) this.animFilter();
    }

    private renderSimAll(): void {`],
  ['        this.aPlay = true;\n        this.aTimer = window.setInterval(() => {\n            this.aPct = Math.min(100, this.aPct + Math.max(1, Math.round(this.aSpeed * 3)));\n', `        this.aPlay = true;
        this.aLast = Date.now(); this.aWait = 0;
        this.aTimer = window.setInterval(() => {
            // no mandar otro cuadro mientras Power BI dibuja el anterior (se acumulaban y la animacion se frenaba)
            const now = Date.now();
            if (this.aWait && now - this.aWait < 1500) return;
            const dt = Math.min(4, (now - this.aLast) / 420);
            this.aLast = now; this.aWait = now;
            this.aPct = Math.min(100, this.aPct + Math.max(1, Math.round(this.aSpeed * 3 * dt)));
`],
]), go('visuals/FlotaInteractiva/pbiviz.json', [['1.22.0.0', '1.23.0.0', 2]]),
go('tools/build.js', [
  ["add('Tema Sim Span', `${SV}\\nRETURN ROUND(span, 0)`, 'Simulador');", "add('Tema Sim Span', `${SV}\\nRETURN ROUND(span, 0)`, 'Simulador');\n// equipo y repuesto simulados: cuando cambia, el visual devuelve el avance a 0\nadd('Tema Sim Equipo', `${SV}\\nRETURN tag & \"|\" & sku`, 'Simulador');"],
  ["const CV_FIELDS_SIMP = { total: ['_Medidas', 'Tema Sim Span', 'M'],", "const CV_FIELDS_SIMP = { seg: ['_Medidas', 'Tema Sim Equipo', 'M'], total: ['_Medidas', 'Tema Sim Span', 'M'],"],
])];
w.forEach(f => f()); console.log('ok');
