// Parche 38: el panel de contratos de Base Instalada muestra el contrato de la faena elegida en el mapa (como el HTML original).
// El mapa filtra Flota[Tag] y eso no llega a DimFaena: la faena se toma de Flota (o de DimFaena si alguien usa un segmentador). Se aplica una vez.
const fs = require('fs'), f = __dirname + '/build.js';
let s = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
if (s.includes('VAR nEq = ')) { console.log('ya aplicado'); process.exit(0); }
const r = (a, b) => { if (s.split(a).length !== 2) throw new Error('no esta una vez: ' + a.slice(0, 80)); s = s.split(a).join(b); };
r(`VAR one = HASONEVALUE(DimFaena[Faena])
VAR f = SELECTEDVALUE(DimFaena[Faena])
VAR con = CALCULATE(COUNTROWS(ContratoFaena), ContratoFaena[ConContrato] = TRUE()) > 0
VAR nivel = CALCULATE(MAX(ContratoFaena[Nivel]))
VAR vig = CALCULATE(MAX(ContratoFaena[VigenteHasta]))
VAR cumpl = CALCULATE(MAX(ContratoFaena[CumplimientoSLAPct]))`, `VAR f = IF(HASONEVALUE(DimFaena[Faena]), VALUES(DimFaena[Faena]), IF(HASONEVALUE(Flota[Faena]), VALUES(Flota[Faena])))
VAR one = NOT ISBLANK(f)
VAR con = LOOKUPVALUE(ContratoFaena[ConContrato], ContratoFaena[Faena], f) = TRUE()
VAR nivel = LOOKUPVALUE(ContratoFaena[Nivel], ContratoFaena[Faena], f)
VAR vig = LOOKUPVALUE(ContratoFaena[VigenteHasta], ContratoFaena[Faena], f)
VAR cumpl = LOOKUPVALUE(ContratoFaena[CumplimientoSLAPct], ContratoFaena[Faena], f)
VAR nEq = CALCULATE(COUNTROWS(Flota), REMOVEFILTERS(Flota), Flota[Faena] = f) + 0`);
r('Selecciona una faena (segmentador) para ver su contrato y sus SLA.', 'Selecciona una faena en el mapa para ver su contrato y sus SLA.');
r("${kv2('Equipos cubiertos', 'COALESCE([Equipos],0)')}", "${kv2('Equipos cubiertos', 'nEq')}");
fs.writeFileSync(f, s); console.log('ok');
