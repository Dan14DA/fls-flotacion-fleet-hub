const fs = require('fs');
for (const f of ['sim_block.js', 'build.js']) {
  let s = fs.readFileSync(f, 'utf8');
  const a = 'VAR eid = MINX(FILTER(ALL(Flota), Flota[Repuesto_Key] = pkey), Flota[EquipoId])';
  if (s.includes(a)) { s = s.split(a).join('VAR eid = IF(HASONEVALUE(Flota[EquipoId]), VALUES(Flota[EquipoId]), MINX(FILTER(ALL(Flota), Flota[Repuesto_Key] = pkey), Flota[EquipoId]))'); }
  if (f === 'build.js' && !s.includes("customV('syncrx'")) {
    const k = "        customV('simctl', 10, 130, 1900, 66, 30, CV_FIELDS_SIM),\n";
    if (!s.includes(k)) throw new Error('simctl');
    s = s.replace(k, k + "        (() => { const v = customV('syncrx', 0, 0, 4, 4, 60, CV_FIELDS_BUS); v.isHidden = true; v.visual.syncGroup = { groupName: 'Equipo', fieldChanges: false, filterChanges: true }; return v; })(),\n");
  }
  fs.writeFileSync(f, s);
}
console.log('ok');
