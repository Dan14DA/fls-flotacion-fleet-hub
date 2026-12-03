// Parche 33: Agenda salta al dia del equipo seguido y Sensores lo muestra con su detalle abierto. Se aplica una vez.
const fs = require('fs'), R = __dirname + '/../';
const go = (f, L) => { let s = fs.readFileSync(R + f, 'utf8').replace(/\r\n/g, '\n'); for (const [a, b, n = 1] of L) { if (s.split(a).length !== n + 1) throw new Error(f + ': ' + a.slice(0, 80)); s = s.split(a).join(b); } return () => fs.writeFileSync(R + f, s); };
if (fs.readFileSync(R + 'tools/build.js', 'utf8').includes('REMOVEFILTERS(DimFaena))`')) { console.log('ya aplicado'); process.exit(0); }
const w = [go('tools/build.js', [
  ['add(\'Tema Sen Equipo\', `IF(COUNTROWS(SenLectura) > 0, IF(HASONEVALUE(Flota[Tag]), VALUES(Flota[Tag]), "-"))`', '// sin REMOVEFILTERS cada fila ve solo los equipos de su faena y la primera podia no ser la del equipo seguido\nadd(\'Tema Sen Equipo\', `IF(COUNTROWS(SenLectura) > 0, CALCULATE(IF(HASONEVALUE(Flota[Tag]), VALUES(Flota[Tag]), "-"), REMOVEFILTERS(DimFaena)))`'],
  ["add('Agenda Total', `CALCULATE(COUNTROWS(Agenda), ALL(Agenda))`", "// el IF es necesario: ALL(Agenda) tambien quita el filtro que llega desde Flota y la medida dejaba vivas todas las filas\nadd('Agenda Total', `IF(COUNTROWS(Agenda) > 0, CALCULATE(COUNTROWS(Agenda), ALL(Agenda)))`"],
  ["total: ['_Medidas', 'Agenda Total', 'M'], tema: ['_Medidas', 'Tema Texto Ag', 'M'] };", "total: ['_Medidas', 'Agenda Total', 'M'], tema: ['_Medidas', 'Tema Texto Ag', 'M'], seg: ['_Medidas', 'Tema Ag Equipo', 'M'] };"],
  ["{ ...CV_FIELDS_AG, seg: ['_Medidas', 'Tema Ag Equipo', 'M'] }", 'CV_FIELDS_AG'],
]), go('visuals/FlotaInteractiva/src/visual.ts', [
  ['        if (this.selKeys.size === 0) this.rowCache = this.rows; else if', `        // Agenda: con un equipo en seguimiento, el dia, mes o fila que habia quedado elegido deja de valer
        const agSel = this.mode === "calendario" || this.mode === "meses" || this.mode === "programa", sigue = agSel && this.segOf(dv) !== "-";
        if (agSel && this.selKeys.size && (!this.rows.length || (sigue && !this.rows.some(r => this.selKeys.has((r.id as any).getKey()))))) { this.selKeys.clear(); this.applySelFilter(); }
        if (sigue) { /* se muestran solo sus filas */ } else if (this.selKeys.size === 0) this.rowCache = this.rows; else if`],
  ['    // Agenda: mantenciones del día elegido', `    private segOf(dv: DataView | undefined): string {
        const t = dv && dv.table, i = t ? t.columns.findIndex(c => c.roles && c.roles["seg"]) : -1;
        return t && t.rows && t.rows.length && i >= 0 ? String(t.rows[0][i] ?? "-") : "-";
    }

    // Agenda: mantenciones del día elegido`],
  ['        const t = dv && dv.table, si = t ? t.columns.findIndex(c => c.roles && c.roles["seg"]) : -1;\n        const seg = t && t.rows && t.rows.length && si >= 0 ? String(t.rows[0][si] ?? "-") : "-";\n', '        const seg = this.segOf(dv);\n'],
  ['            this.senBuild();\n        }\n', '            this.senBuild();\n            // equipo en seguimiento: se abre su detalle\n            if (units.length === 1 && units[0].tag === seg) this.senOpen(units[0].id);\n        }\n'],
]), go('visuals/FlotaInteractiva/pbiviz.json', [['1.19.0.0', '1.20.0.0', 2]])];
w.forEach(f => f()); console.log('ok');
