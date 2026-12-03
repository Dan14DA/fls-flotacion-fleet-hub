const fs=require('fs');
const src=fs.readFileSync((require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/FLS - Flotación_v4.html'),'utf8').split('\n');
const grab=(a,b)=>src.slice(a-1,b).join('\n');
// constants
const code=grab(1313,1403)+'\n'+grab(2608,2608)+'\n'+grab(2611,2615)+'\nreturn {FLS_EQUIPMENT_DATA,FAENAS_CHILE,MODELOS_FLS,FAENA_MAP,SLA_TIERS};';
const C=new Function(code)();
let s=20261201; const rnd=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const T={};
T.DimEquipo={cols:[['Equipo_Key','text'],['Equipo','text']],rows:Object.entries(C.FLS_EQUIPMENT_DATA).map(([k,v])=>[k,v.name])};
// repuestos + bodega
const rep=[],bod=[];let sc=1;
for(const [ek,eo] of Object.entries(C.FLS_EQUIPMENT_DATA))for(const [pk,p] of Object.entries(eo.parts)){
 const pan=(sc%5===0)?0:ri(1,8), san=(sc%7===0)?0:ri(5,29);
 const sku='SKU-FLS-'+String(sc).padStart(3,'0');
 rep.push([sku,pk,ek,p.name,p.baseMaxDays,p.ltPanol,p.ltSantiago,p.ltFabrica]);
 bod.push([sku,pan,san]);sc++;}
T.DimRepuesto={cols:[['SKU','text'],['Repuesto_Key','text'],['Equipo_Key','text'],['Repuesto','text'],['VidaBaseDias','int'],['LeadTimePanolDias','int'],['LeadTimeSantiagoDias','int'],['LeadTimeFabricaDias','int']],rows:rep};
T.Bodega={cols:[['SKU','text'],['StockPanol','int'],['StockSantiago','int']],rows:bod};
T.DimModelo={cols:[['Modelo','text'],['Equipo_Key','text'],['ParteTipica','text']],rows:C.MODELOS_FLS.map(m=>[m.model,m.eqKey,m.partDesc])};
T.DimFaena={cols:[['Faena','text'],['Region','text'],['Mineral','text'],['MapaX','num'],['MapaY','num'],['MapaLado','text'],['MapaEtiquetaY','num']],
 rows:C.FAENAS_CHILE.map(f=>{const m=C.FAENA_MAP.find(x=>x.name===f.name);return [f.name,f.region,f.mineral,m.x,m.y,m.side,m.ly]})};
const SL=C.SLA_TIERS;
T.DimSLA={cols:[['Nivel','text'],['OrdenNivel','int'],['Respuesta','text'],['Resolucion','text'],['Entrega','text'],['Disponibilidad','text'],['StockSeguridad','text'],['Visitas','text'],['Soporte','text']],
 rows:['Platinum','Gold','Silver'].map((n,i)=>[n,i+1,SL[n].resp,SL[n].resol,SL[n].entrega,SL[n].disp,SL[n].seg,SL[n].visitas,SL[n].soporte])};
// flota
const fl=[];
for(let i=1;i<=100;i++){const fa=C.FAENAS_CHILE[i%C.FAENAS_CHILE.length],mo=C.MODELOS_FLS[i%C.MODELOS_FLS.length];
 const pks=Object.keys(C.FLS_EQUIPMENT_DATA[mo.eqKey].parts),pk=pks[Math.floor(i/C.MODELOS_FLS.length)%pks.length];
 const tr=Math.round(5+rnd()*95);const st=tr<20?'En Mantención':tr<40?'Alerta Preventiva':'Normal';
 fl.push([i,'FLS-CL-'+String(i).padStart(3,'0'),mo.model,pk,fa.name,2017+(i%8),tr,st]);}
T.Flota={cols:[['EquipoId','int'],['Tag','text'],['Modelo','text'],['Repuesto_Key','text'],['Faena','text'],['AnioInstalacion','int'],['TRPct','int'],['Estado','text']],rows:fl};
// contratos
const cnt=n=>fl.filter(x=>x[4]===n).length;const names=C.FAENA_MAP.map(f=>f.name);
const sin=new Set([...names].sort((a,b)=>cnt(a)-cnt(b)||a.localeCompare(b)).slice(0,2));
const order=['Platinum','Gold','Silver','Gold','Platinum','Gold','Silver','Gold','Silver','Platinum'];let k=0;
const con=[];
names.forEach(n=>{if(sin.has(n)){con.push([n,false,null,null,null]);return;}
 const t=order[k++%order.length],fl_=t==='Platinum'?96:t==='Gold'?93:89;
 const d=new Date(Date.UTC(2026,11,1)+(8+ri(0,26))*30*864e5);
 con.push([n,true,t,d.toISOString().slice(0,10),fl_+ri(0,99-fl_)]);});
T.ContratoFaena={cols:[['Faena','text'],['ConContrato','bool'],['Nivel','text'],['VigenteHasta','date'],['CumplimientoSLAPct','int']],rows:con};
// transito
const tr=[];let seq=450012;
bod.forEach((b,idx)=>{const sku=b[0];
 if(rnd()<(b[2]===0?.85:.35)){const pl=rnd()<.4;const q=ri(2,10);const disp=pl?ri(4,45):0;const eta=pl?0:ri(-7,28);const via=rnd()<.3?'Aéreo':'Marítimo';
  tr.push(['OC-'+(seq++),sku,q,'A',pl?'planta':'t1',disp,eta,via]);}
 if(rnd()<(b[1]===0?.8:.4)){const cd=rnd()<.3;const q=ri(1,5);const disp=cd?ri(1,4):0;const eta=cd?0:ri(-4,9);
  tr.push(['OC-'+(seq++),sku,q,'B',cd?'cd':'t2',disp,eta,'Terrestre']);}});
tr.forEach(o=>{if(o[4]==='planta')o[6]=o[5]+22;if(o[4]==='cd')o[6]=o[5]+4;});
T.Transito={cols:[['OC','text'],['SKU','text'],['Cantidad','int'],['Flujo','text'],['Etapa','text'],['DiasDespacho','int'],['ETADias','int'],['Via','text']],rows:tr};
// M
const q=v=>v===null?'null':typeof v==='string'?'"'+v.replace(/"/g,'""')+'"':typeof v==='boolean'?String(v):String(v);
const mt={text:'text',int:'Int64.Type',num:'number',bool:'logical',date:'date'};
for(const [n,t] of Object.entries(T)){
 const hasDate=t.cols.some(c=>c[1]==='date');
 const typ='type table ['+t.cols.map(c=>c[0]+' = '+(c[1]==='int'?'Int64.Type':c[1]==='text'?'text':c[1]==='num'?'number':c[1]==='bool'?'logical':'date')+']';
 const rows=t.rows.map(r=>'{'+r.map((v,i)=>t.cols[i][1]==='date'&&v?'#date('+v.replace(/-0?/g,',').replace(/^,/,'')+')':q(v)).join(',')+'}').join(',\n');
 t.m='let\n    Origen = #table(\n'+typ.replace('Int64.Type','Int64.Type')+'],\n{\n'+rows+'\n})\nin\n    Origen';
 fs.writeFileSync(n+'.m',t.m);console.log(n,t.rows.length);}
fs.writeFileSync('tables.json',JSON.stringify(T));
