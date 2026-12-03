// extrae los datos de la tabla Agenda del modelo para harness8.html
const fs=require('fs'),R=__dirname+'/../../';const s=fs.readFileSync(R+'FLS-Flotacion.SemanticModel/definition/tables/Agenda.tmdl','utf8');
const rows=[...s.slice(s.indexOf('], {')).matchAll(/\{(\d+, "[^{}]*)\}/g)].map(m=>JSON.parse('['+m[1]+']'));
fs.writeFileSync(R+'tools/data/agenda.json',JSON.stringify(rows));console.log(rows.length);
