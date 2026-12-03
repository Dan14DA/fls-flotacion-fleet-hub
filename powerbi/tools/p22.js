const fs=require('fs');
let s=fs.readFileSync('build.js','utf8');
const a="        customV('simall', 24, 972, 1232, 188, 35, CV_FIELDS_SIMP),\n";
if(!s.includes(a)){console.log('no');process.exit(1);}
s=s.replace(a,"        (() => { const v = customV('simall', 24, 972, 1232, 188, 35, CV_FIELDS_SIMP); v.visual.visualContainerObjects.visualHeader = [{ properties: { show: lit('false') } }]; return v; })(),\n");
fs.writeFileSync('build.js',s);console.log('ok');
