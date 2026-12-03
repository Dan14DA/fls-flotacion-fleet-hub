// Visual v1.15: modo "pronostico" (src/pronostico.ts) y "syncrt" (etiqueta de seguimiento que ademas publica el equipo elegido en la hoja)
const fs = require('fs');
const F = (require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/visuals/FlotaInteractiva/');
let ts = fs.readFileSync(F + 'src/visual.ts', 'utf8').replace(/\r\n/g, '\n');
if (ts.includes('"pronostico"')) { console.log('ya aplicado'); process.exit(0); }
const orig = ts;
const die = (...a) => { console.log('ERROR', ...a); process.exit(1); };
const rep = (a, b, n = 1) => { const k = ts.split(a).length - 1; if (k !== n) die('esperaba', n, 'hay', k, ':', a.slice(0, 80)); ts = ts.split(a).join(b); };

rep('import { CHILE_PATH,', 'import { Pronostico } from "./pronostico";\nimport { CHILE_PATH,');
rep('"syncrx" | "synctx";', '"syncrx" | "synctx" | "syncrt" | "pronostico";');
rep('"syncrx", "synctx"].includes(m)', '"syncrx", "synctx", "syncrt", "pronostico"].includes(m)', 2);
rep('        this.rows = this.parse(dv);\n', '        if (this.mode === "pronostico") { this.renderPron(dv); return; }\n        this.rows = this.parse(dv);\n');
rep('        if (this.mode === "syncrx") { this.renderSyncRx(options); return; }', `        if (this.mode === "syncrt") {
            const cur = this.tagFilter(options);
            if (this.rows.length === 1 && this.rows[0].tag !== cur) this.pushTag(this.rows[0].tag); else if (!this.rows.length && cur) this.pushTag("");
        }
        if (this.mode === "syncrx" || this.mode === "syncrt") { this.renderSyncRx(options); return; }`);
rep('        this.builtMode = "syncrx";', '        this.builtMode = this.mode;');
rep('    private txLast: string | null = null;', `    private txLast: string | null = null;
    private pron: Pronostico | null = null;
    private pickTimer: number | undefined;

    private renderPron(dv: DataView | undefined): void {
        if (!this.pron) {
            this.pron = new Pronostico(this.root, (e, h) => this.setHtml(e, h), tag => {
                // filtro breve en la hoja: la etiqueta de seguimiento lo recoge y lo publica; luego se retira
                this.pushTag(tag);
                window.clearTimeout(this.pickTimer);
                this.pickTimer = window.setTimeout(() => this.pushTag(""), 1500);
            });
        }
        this.builtMode = "pronostico";
        this.root.className = "fls fls-pro" + (this.light ? " light" : "");
        const l = this.pron.update(dv);
        if (l === undefined) return;
        this.light = l;
        this.root.classList.toggle("light", l);
    }`);
rep('    public destroy(): void {', '    public destroy(): void {\n        if (this.pron) this.pron.destroy();\n        window.clearTimeout(this.pickTimer);');

const c = JSON.parse(fs.readFileSync(F + 'capabilities.json', 'utf8'));
c.dataRoles.push({ displayName: 'Equipo en seguimiento', name: 'seg', kind: 'Measure' });
c.dataViewMappings[0].table.rows.select.push({ for: { in: 'seg' } });
c.objects.vista.properties.modo.type.enumeration.push({ value: 'syncrt', displayName: 'Etiqueta de seguimiento que publica' }, { value: 'pronostico', displayName: 'Pronóstico' });
let st = fs.readFileSync(F + 'src/settings.ts', 'utf8');
const s0 = '{ value: "synctx", displayName: "Emisor de equipo en seguimiento" }';
if (!st.includes(s0)) die('settings');

fs.writeFileSync(F + 'src/visual.bak_v114.ts', orig);
fs.writeFileSync(F + 'src/visual.ts', ts);
fs.writeFileSync(F + 'capabilities.json', JSON.stringify(c, null, 4));
fs.writeFileSync(F + 'src/settings.ts', st.replace(s0, s0 + ',\n            { value: "syncrt", displayName: "Etiqueta de seguimiento que publica" },\n            { value: "pronostico", displayName: "Pronóstico" }'));
fs.appendFileSync(F + 'style/visual.less', `
/* ---------- pronostico ---------- */
.fls-pro { background: transparent; border: 0; border-radius: 0; overflow: hidden auto; gap: 14px; scrollbar-width: thin; scrollbar-color: var(--bd) transparent; }
.fls-pro > * { flex-shrink: 0; }
.fls-pro .p { background: var(--bg); border: 1px solid var(--bd); border-radius: 16px; padding: 16px 18px; }
.fls-pro h2 { margin: 0; font-size: 19px; font-weight: 800; }
.fls-pro h2 i, .fls-pro h3 i { font-style: normal; color: var(--c); }
.fls-pro h3 { margin: 0 0 12px; font-size: 14.4px; font-weight: 800; letter-spacing: .04em; text-transform: uppercase; color: var(--c); }
.fls-pro h3 small { font: 400 12.6px Consolas, monospace; letter-spacing: 0; text-transform: none; color: var(--mu2); }
.fls-pro h3 .bd { font: 700 12px Consolas, monospace; letter-spacing: 0; text-transform: none; padding: 2px 10px; border-radius: 999px; border: 1px solid color-mix(in srgb, var(--c) 35%, transparent); background: color-mix(in srgb, var(--c) 12%, transparent); }
.fls-pro h4 { margin: 0 0 6px; font-size: 14px; }
.fls-pro .hd p { margin: 6px 0 12px; font-size: 14px; line-height: 1.45; color: var(--mu); }
.fls-pro .hd em { font-style: normal; color: var(--w); }
.fls-pro .it { display: flex; align-items: center; gap: 10px; font-size: 13px; font-weight: 700; color: var(--mu); }
.fls-pro select { background: var(--act2); color: var(--tx); border: 1px solid var(--act2b); border-radius: 10px; padding: 7px 10px; font: 600 14.4px "Segoe UI", Arial, sans-serif; outline: none; cursor: pointer; }
.fls-pro .it select { width: 640px; font-weight: 700; }
.fls-pro .ctx { margin-top: 8px; font: 700 14px Consolas, monospace; color: var(--w); }
.fls-pro .sl { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px 20px; }
.fls-pro .sl label { display: flex; justify-content: space-between; gap: 8px; font-size: 13.5px; color: var(--mu); margin-bottom: 8px; }
.fls-pro .sl label span { border-bottom: 1px dotted var(--mu2); white-space: nowrap; }
.fls-pro .sl output { font: 700 14px Consolas, monospace; color: var(--c); white-space: nowrap; }
.fls-pro .sl .off { opacity: .35; }
.fls-pro input[type=range] { -webkit-appearance: none; appearance: none; display: block; width: 100%; height: 7px; margin: 5px 0; border-radius: 5px; outline: none; cursor: pointer; background: linear-gradient(90deg, var(--c) var(--pc, 50%), var(--act2b) var(--pc, 50%)); }
.fls-pro input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 17px; height: 17px; border-radius: 50%; border: 0; background: var(--c); }
.fls-pro .nt { margin: 14px 0 0; font-size: 13px; color: var(--mu2); }
.fls-pro .op { display: flex; align-items: center; flex-wrap: wrap; gap: 16px; margin-top: 14px; font-size: 14px; color: var(--mu); }
.fls-pro .op select { margin-left: 6px; }
.fls-pro .op button { padding: 9px 16px; border-radius: 12px; border: 1px solid var(--act2b); background: var(--act2); color: var(--tx); font: 700 14px "Segoe UI", Arial, sans-serif; cursor: pointer; }
.fls-pro .op button:hover { border-color: var(--c); }
.fls-pro .k { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 12px; }
.fls-pro .k > div { background: var(--bg); border: 1px solid var(--bd); border-radius: 14px; padding: 12px 14px; min-width: 0; }
.fls-pro .k span { display: block; font-size: 12px; text-transform: uppercase; color: var(--mu); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fls-pro .k b { display: block; margin: 5px 0 3px; font: 700 21px Consolas, monospace; white-space: nowrap; }
.fls-pro .k small { display: block; font: 400 12.6px Consolas, monospace; color: var(--mu2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fls-pro .g { background: var(--in); border: 1px solid var(--bd); border-radius: 14px; padding: 12px 14px; min-width: 0; }
.fls-pro svg { display: block; width: 100%; height: auto; font-family: "Segoe UI", Arial, sans-serif; }
.fls-pro svg .h { paint-order: stroke; stroke: var(--in); stroke-width: 4px; stroke-linejoin: round; }
.fls-pro .two { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.fls-pro .g + .two { margin-top: 14px; }
.fls-pro .three { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 14px; }
.fls-pro .three > div { background: var(--in); border: 1px solid var(--bd); border-radius: 14px; padding: 12px 14px; }
.fls-pro .three span { display: block; font-size: 12.6px; text-transform: uppercase; color: var(--mu); margin-bottom: 4px; }
.fls-pro .three b { font: 700 22px Consolas, monospace; }
.fls-pro .three small { font: 400 13.2px Consolas, monospace; color: var(--mu2); }
.fls-pro .rc { margin-bottom: 14px; padding: 13px 16px; border-radius: 12px; font-size: 14.4px; font-weight: 600; line-height: 1.45; color: var(--c); border: 1px solid color-mix(in srgb, var(--c) 35%, transparent); background: color-mix(in srgb, var(--c) 9%, transparent); }
.fls-pro table { width: 100%; border-collapse: separate; border-spacing: 0; border: 1px solid var(--bd); border-radius: 12px; overflow: hidden; font: 400 14px Consolas, monospace; }
.fls-pro th { background: var(--in); color: var(--mu); font-size: 12.6px; text-transform: uppercase; text-align: left; padding: 11px 14px; }
.fls-pro td { padding: 11px 14px; border-top: 1px solid var(--bd); }
.fls-pro tr.on td { background: var(--rowh); }
.fls-pro .r { text-align: right; } .fls-pro .c { text-align: center; } .fls-pro .m { color: var(--mu2); }
.fls-pro .pl { display: inline-block; margin-left: 6px; padding: 1px 11px; border-radius: 999px; font-size: 12.6px; font-weight: 700; color: var(--e); border: 1px solid var(--e); }
.fls-pro .tx ul { margin: 0; padding-left: 20px; font-size: 14px; line-height: 1.5; color: var(--mu); }
.fls-pro .tx li { margin-bottom: 6px; }
`);
const pj = JSON.parse(fs.readFileSync(F + 'pbiviz.json', 'utf8'));
pj.visual.version = '1.15.0.0'; pj.version = '1.15.0.0';
fs.writeFileSync(F + 'pbiviz.json', JSON.stringify(pj, null, 2));
console.log('ok');
