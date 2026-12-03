// Parche 32: Base Instalada adopta el equipo elegido en otra hoja (antes lo borraba al abrirse). Se aplica una vez.
// emisor: recien abierta la hoja no pisa el seguimiento -> limpiador ve 1 fila y filtra la tabla con ella un momento -> la tabla selecciona esa fila.
const fs = require('fs'), F = __dirname + '/../visuals/FlotaInteractiva/src/visual.ts';
let s = fs.readFileSync(F, 'utf8').replace(/\r\n/g, '\n');
if (s.includes('private born')) { console.log('ya aplicado'); process.exit(0); }
const r = (a, b) => { if (s.split(a).length !== 2) throw new Error(a); s = s.split(a).join(b); };
r('        if (this.mode === "tabla" && this.selKeys.size && !this.rows.length)', `        // equipo que viene elegido de otra hoja (solo al abrir esta): la tabla selecciona su fila
        if (this.mode === "tabla" && this.rows.length === 1 && this.rowCache.length > 1 && Date.now() - this.born < 8000 && !this.clicked && !this.selKeys.has(this.rows[0].tag)) {
            this.selKeys = new Set<string>([this.rows[0].tag]);
            this.applySelFilter();
            window.setTimeout(() => this.verSel(), 600);
        }
        if (this.mode === "tabla" && this.selKeys.size && !this.rows.length)`);
r('        const cur = this.tagFilter(options), nuevo = want !== this.txLast;\n        this.txCur = cur; this.txWant = want;\n', `        const cur = this.tagFilter(options), nuevo = want !== this.txLast;
        this.txCur = cur; this.txWant = want;
        // recien abierta la hoja y con un equipo elegido en otra: no pisarlo, la tabla lo va a seleccionar
        if (this.txLast === null && cur && cur !== NADIE && cur !== want) { this.txLast = want; return; }
`);
r('        const cur = this.tagFilter(options);\n        if (!this.rows.length && !cur)', `        const cur = this.tagFilter(options);
        if (this.rows.length === 1 && !cur && !this.pickTimer && Date.now() - this.born < 6000) {
            this.pickTimer = window.setTimeout(() => { this.clPulso = false; this.pushTag(""); }, 2000);
            this.clPulso = true;
            this.pushTag(this.rows[0].tag);
            return;
        }
        if (this.clPulso) return;
        if (!this.rows.length && !cur)`);
r('    private txCur = "";\n', `    private born = Date.now();
    private clicked = false;
    private clPulso = false;
    // deja a la vista la fila elegida
    private verSel(): void {
        const b = this.root.querySelector(".scroll") as HTMLElement | null, t = this.root.querySelector("tr.sel") as HTMLElement | null;
        if (b && t) b.scrollTop += t.getBoundingClientRect().top - b.getBoundingClientRect().top - b.clientHeight / 2;
    }
    private txCur = "";
`);
// clic del usuario en la tabla de flota: manda sobre lo que venga de fuera
r(`                const r = this.rows[Number(tr.getAttribute("data-i"))];
                if (!r) return;
                const multi = ev.ctrlKey || ev.metaKey || ev.shiftKey;
                const sel = this.selMgr.getSelectionIds();
                const key = (r.id as any).getKey();
                const already = sel.length === 1 && (sel[0] as any).getKey() === key;
                if (already && !multi) { this.selMgr.clear().then(() => this.applySelection()); return; }
                this.dbgSel(r.id, multi).then(() => this.applySelection());
            };
        }
        this.fillTable();`, `                const r = this.rows[Number(tr.getAttribute("data-i"))];
                if (!r) return;
                this.clicked = true;
                const multi = ev.ctrlKey || ev.metaKey || ev.shiftKey;
                const sel = this.selMgr.getSelectionIds();
                const key = (r.id as any).getKey();
                const already = sel.length === 1 && (sel[0] as any).getKey() === key;
                if (already && !multi) { this.selMgr.clear().then(() => this.applySelection()); return; }
                this.dbgSel(r.id, multi).then(() => this.applySelection());
            };
        }
        this.fillTable();`);
fs.writeFileSync(F, s); console.log('ok');
