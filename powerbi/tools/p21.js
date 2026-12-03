const fs=require('fs');
for (const f of ['sim_block.js','build.js']) {
  let s=fs.readFileSync(f,'utf8');
  const a='padding:12px 14px;height:120px;position:relative';
  const n=s.split(a).length-1;
  s=s.split(a).join('padding:12px 14px;box-sizing:border-box;height:116px;position:relative');
  fs.writeFileSync(f,s);
  console.log(f,n);
}
// layout: un solo visual simall
let s=fs.readFileSync('build.js','utf8');
const i0=s.indexOf("        slSl('SimAbrasion'");
const i1=s.indexOf("        htmlVisual('HTML Sim Avance'");
const i2=s.indexOf("        customV('simanim'");
const i3=s.indexOf('\n',i2)+1;
if(i0<0||i1<0||i2<0){console.log('no encontrado');process.exit(1);}
// quitar slSl (i0..i1) y simanim; agregar simall tras Avance
s=s.slice(0,i0)+s.slice(i1,i2)+"        customV('simall', 24, 972, 1232, 188, 35, CV_FIELDS_SIMP),\n"+s.slice(i3);
// quitar helper slSl
const h0=s.indexOf("      const slSl = ");
const h1=s.indexOf("      return [\n        ...topBar(PG.simu)");
if(h0>=0&&h1>h0) s=s.slice(0,h0)+s.slice(h1);
fs.writeFileSync('build.js',s);
console.log('ok');
