const fs=require('fs');
let s=fs.readFileSync('build.js','utf8');
const old="        customV('simpar', 40, 978, 1200, 30, 33, CV_FIELDS_TEMA),\n";
if(!s.includes(old)){console.log('no');process.exit(1);}
const nw=`        slSl('SimAbrasion', 'Abrasividad', 40, 972, 580, 44, 33, '#38bdf8'),
        slSl('SimCarga', 'Carga', 660, 972, 580, 44, 34, '#facc15'),
`;
s=s.replace(old,nw);
const helper=`      const slSl = (table, col, x, y, w, h, z, color) => {
        const v = slicer(table, col, '', x, y, w, z);
        v.position.height = h;
        v.visual.objects = {
          header: [{ properties: { show: lit('false') } }],
          slider: [{ properties: { show: lit('true'), color: { solid: { color: lit(\`'\${color}'\`) } } } }],
          numericInputStyle: [{ properties: { fontColor: mcol('Tema Slicer Texto'), background: mcol('Tema Slicer Fondo') } }],
        };
        v.visual.visualContainerObjects.background = [{ properties: { show: lit('false') } }];
        v.visual.visualContainerObjects.padding = [{ properties: { top: lit('2D'), bottom: lit('2D'), left: lit('4D'), right: lit('4D') } }];
        return v;
      };
`;
s=s.replace("      return [\n        ...topBar(PG.simu),", helper+"      return [\n        ...topBar(PG.simu),");
fs.writeFileSync('build.js',s);
console.log('ok');
