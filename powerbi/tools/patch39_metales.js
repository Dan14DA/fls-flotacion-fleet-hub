// Parche 39: etiquetas y puntos del nivel de contrato con color de su metal (platino, oro, plata), legibles en tema claro y oscuro. Se aplica una vez.
const fs = require('fs'), f = __dirname + '/build.js';
let s = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
if (s.includes('const METAL = ')) { console.log('ya aplicado'); process.exit(0); }
const r = (a, b) => { if (s.split(a).length !== 2) throw new Error('no esta una vez: ' + a.slice(0, 90)); s = s.split(a).join(b); };
// degradados metalicos con texto oscuro: el chip trae su propio fondo, asi se lee igual en los dos temas
const METAL = {
  Platinum: 'background:linear-gradient(135deg,#f8fbff 0%,#c9d6e3 45%,#eef3f9 60%,#aebdcc 100%);color:#1e293b;border:1px solid #8a9bb0',
  Gold: 'background:linear-gradient(135deg,#fff1b8 0%,#e0b43c 45%,#ffe08a 60%,#b8860b 100%);color:#3a2800;border:1px solid #a87a10',
  Silver: 'background:linear-gradient(135deg,#ffffff 0%,#c4c8cd 45%,#eceef0 60%,#9aa1a9 100%);color:#1f2937;border:1px solid #8b9198',
};
const dot = k => `display:inline-block;width:11px;height:11px;border-radius:50%;vertical-align:-1px;margin-right:6px;${METAL[k].replace(/;color:[^;]+/, '')}`;
r("const slaRow2 = ", `const METAL = ${JSON.stringify(METAL)};\nconst slaRow2 = `);
r("<span style='color:var(--c)'>●</span> Platinum", `<span style='${dot('Platinum')}'></span>Platinum`);
r("<span style='color:var(--w)'>●</span> Gold", `<span style='${dot('Gold')}'></span>Gold`);
r("<span style='color:var(--m)'>●</span> Silver", `<span style='${dot('Silver')}'></span>Silver`);
r("<span style='padding:2px 12px;border-radius:999px;font-size:11px;font-weight:700;border:1px solid ${OK};color:${OK};background:color-mix(in srgb, ${OK} 12%, transparent)'>`)} & nivel & ${q(`</span>",
  "<span style='padding:2px 12px;border-radius:999px;font-size:11px;font-weight:800;letter-spacing:.03em;box-shadow:inset 0 1px 0 rgba(255,255,255,.7);`)} & SWITCH(nivel, \"Platinum\", \"${METAL.Platinum}\", \"Gold\", \"${METAL.Gold}\", \"${METAL.Silver}\") & \"'>\" & nivel & ${q(`</span>");
fs.writeFileSync(f, s); console.log('ok');
