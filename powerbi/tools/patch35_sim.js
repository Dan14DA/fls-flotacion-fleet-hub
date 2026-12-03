// Parche 35: el Simulador aplica el repuesto que muestra al abrir y recuerda el elegido al volver. Alineacion fina. Se aplica una vez.
const fs = require('fs'), R = __dirname + '/../';
const go = (f, L) => { let s = fs.readFileSync(R + f, 'utf8').replace(/\r\n/g, '\n'); for (const [a, b, n = 1] of L) { if (s.split(a).length !== n + 1) throw new Error(f + ': hay ' + (s.split(a).length - 1) + ' de ' + a.slice(0, 80)); s = s.split(a).join(b); } return () => fs.writeFileSync(R + f, s); };
const w = [go('visuals/FlotaInteractiva/src/visual.ts', [
  ['if (this.mode === "simctl") { this.renderSimCtl(true);', 'if (this.mode === "simctl") { this.simRestore(options); this.renderSimCtl(true);'],
  ['        if (!this.sEq && eqs.length) { this.sEq = eqs[0];', '        if (!this.sEq && eqs.length) { ext = true; this.sEq = eqs[0];'],
  ['    private simApply(): void {', `    // al volver a la hoja: lo que ya estaba filtrado es lo elegido
    private simRestore(options: VisualUpdateOptions): void {
        if (this.sEq) return;
        const jf: any[] = ((options as any).jsonFilters || []) as any[], v = (c: string): string => { const f = jf.find(x => x && x.target && x.target.column === c && x.values && x.values.length === 1); return f ? String(f.values[0]) : ""; };
        const e = v("Equipo"), p = v("RepuestoBase");
        if (e && this.rows.some(r => r.equipo === e && r.repuesto === p)) { this.sEq = e; this.sRp = p; this.sEsc = v("Escenario").charAt(0) || "A"; }
    }

    private simApply(): void {`],
]), go('tools/build.js', [
  ["'HTML Sim Inventario', 1280, 206, 630,", "'HTML Sim Inventario', 1248, 206, 662,"], ["'HTML Sim Decisión', 1280, 546, 630,", "'HTML Sim Decisión', 1248, 546, 662,"], ["'HTML Sim Bitácora', 1280, 856, 630,", "'HTML Sim Bitácora', 1248, 856, 662,"],
  ['font-size:9.5px', 'font-size:10px', 4],
]), go('tools/botones_paginas.js', [["customV('eqsku', 1300,", "customV('eqsku', 1305,"], ["'Simular en Predict+', 1300, 1188,", "'Simular en Predict+', 1305, 1188,"]])];
w.forEach(f => f()); console.log('ok');
