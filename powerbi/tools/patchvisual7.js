// Visual propio v1.6: un solo visual "simall" con deslizadores dibujados con divs (pointer events) + controles de animacion
const fs = require('fs');
const F = (require('path').resolve(__dirname, '..').replace(/\\/g, '/') + '/visuals/FlotaInteractiva/');
let ts = fs.readFileSync(F + 'src/visual.ts', 'utf8');
if (ts.includes('renderSimAll')) { console.log('ya aplicado'); process.exit(0); }
fs.writeFileSync(F + 'src/visual.bak_v15.ts', ts);
const rep = (a, b) => { if (!ts.includes(a)) { console.log('NO ENCONTRADO (ts):', a.slice(0, 90)); process.exit(1); } ts = ts.replace(a, b); };

rep('"simpar" | "simanim";\n', '"simpar" | "simanim" | "simall";\n');
rep('"simpar", "simanim"].includes(m) ? m : "mapa")', '"simpar", "simanim", "simall"].includes(m) ? m : "mapa")');
rep('"simpar", "simanim"].includes(m);', '"simpar", "simanim", "simall"].includes(m);');
rep('        if (this.mode === "simpar") {',
  '        if (this.mode === "simall") { const sp = this.rows.length ? this.rows[0].total : 0; if (sp > 0) this.simSpan = sp; this.renderSimAll(); this.root.classList.toggle("light", this.light); return; }\n        if (this.mode === "simpar") {');
rep('    private simSpan = 100;', '    private simSpan = 100;\n    private slEl: HTMLElement | null = null;\n    private anEl: HTMLElement | null = null;\n    private slDrag = "";\n    private slSent = "";');

// una sola llamada de filtro por paso (merge reemplaza el filtro de la misma columna)
rep('this.pushFilters(this.aPct > 0 ? [this.basicF("SimAvance", "Avance", Math.round(this.aPct))] : []);',
  'if (this.builtMode === "simall") { this.host.applyJsonFilter([this.basicF("SimAvance", "Avance", Math.round(this.aPct))] as any, "general", "filter", 0 as any); return; }\n        this.pushFilters(this.aPct > 0 ? [this.basicF("SimAvance", "Avance", Math.round(this.aPct))] : []);');

const fn = `
    // ---------------------------------------------------------------- simulador: deslizadores + animacion (un solo visual)
    private renderSimAll(): void {
        if (this.builtMode !== "simall") {
            this.builtMode = "simall";
            this.root.className = "fls fls-all" + (this.light ? " light" : "");
            this.setHtml(this.root,
                \`<div class="sl"><div class="rs a" data-k="a" tabindex="0"><div class="tk"></div><div class="th"></div></div><div class="rs c" data-k="c" tabindex="0"><div class="tk"></div><div class="th"></div></div></div><div class="an"></div>\`);
            this.slEl = this.root.querySelector(".sl") as HTMLElement;
            this.anEl = this.root.querySelector(".an") as HTMLElement;
            this.bindSliders();
            (this.anEl as HTMLElement).onclick = (ev: MouseEvent) => this.animClick(ev);
        }
        this.placeSliders();
        this.refreshAnim();
    }

    private slCfg(k: string): { min: number; max: number; step: number } {
        return k === "a" ? { min: 80, max: 220, step: 10 } : { min: 70, max: 140, step: 5 };
    }

    private placeSliders(): void {
        if (!this.slEl) return;
        this.slEl.querySelectorAll(".rs").forEach(el => {
            const k = el.getAttribute("data-k") as string;
            const c = this.slCfg(k);
            const v = k === "a" ? this.pAbr : this.pCar;
            const p = (v - c.min) / (c.max - c.min);
            (el.querySelector(".th") as HTMLElement).style.left = "calc(9px + (100% - 18px) * " + p + ")";
        });
    }

    private commitSliders(): void {
        const sig = this.pAbr + "|" + this.pCar;
        if (sig === this.slSent) return;
        this.slSent = sig;
        this.host.applyJsonFilter([this.basicF("SimAbrasion", "Abrasividad", this.pAbr), this.basicF("SimCarga", "Carga", this.pCar)] as any, "general", "filter", 0 as any);
    }

    private bindSliders(): void {
        (this.slEl as HTMLElement).querySelectorAll(".rs").forEach(node => {
            const el = node as HTMLElement;
            const k = el.getAttribute("data-k") as string;
            const c = this.slCfg(k);
            const setV = (v: number) => {
                const q = Math.min(c.max, Math.max(c.min, Math.round((v - c.min) / c.step) * c.step + c.min));
                if (k === "a") this.pAbr = q; else this.pCar = q;
                this.placeSliders();
            };
            const fromEv = (ev: PointerEvent) => {
                const r = el.getBoundingClientRect();
                const s = el.offsetWidth ? r.width / el.offsetWidth : 1;
                const p = Math.min(1, Math.max(0, (ev.clientX - r.left - 9 * s) / Math.max(1, r.width - 18 * s)));
                setV(c.min + p * (c.max - c.min));
            };
            el.addEventListener("pointerdown", (ev: PointerEvent) => {
                this.slDrag = k;
                try { el.setPointerCapture(ev.pointerId); } catch (e) { /* sin captura */ }
                el.classList.add("drag");
                fromEv(ev);
            });
            el.addEventListener("pointermove", (ev: PointerEvent) => { if (this.slDrag === k) fromEv(ev); });
            const end = () => {
                if (this.slDrag !== k) return;
                this.slDrag = "";
                el.classList.remove("drag");
                this.commitSliders();
            };
            el.addEventListener("pointerup", end);
            el.addEventListener("pointercancel", end);
            el.addEventListener("keydown", (ev: KeyboardEvent) => {
                const d = ev.key === "ArrowRight" || ev.key === "ArrowUp" ? 1 : ev.key === "ArrowLeft" || ev.key === "ArrowDown" ? -1 : 0;
                if (!d) return;
                ev.preventDefault();
                setV((k === "a" ? this.pAbr : this.pCar) + d * c.step);
                this.commitSliders();
            });
        });
    }

    private refreshAnim(): void {
        if (!this.anEl) return;
        const sp = [0.7, 1, 5, 10];
        this.setHtml(this.anEl,
            \`<button class="play" data-a="play"><span class="fill" style="width:\${this.aPct}%"></span><span class="pt">\${this.aPlay ? "❚❚ PAUSAR ANIMACIÓN" : "▶ INICIAR ANIMACIÓN"}</span></button>\` +
            \`<button class="plus" data-a="plus">⏭ +10d</button>\` +
            \`<div class="spd"><span>Velocidad:</span><span class="chs">\${sp.map(v => \`<button class="sc\${v === this.aSpeed ? " on" : ""}" data-s="\${v}">\${v}x</button>\`).join("")}</span></div>\`);
    }

    private animClick(ev: MouseEvent): void {
        const el = ev.target as Element;
        const s = el.closest("button[data-s]") as HTMLElement | null;
        if (s) { this.aSpeed = Number(s.getAttribute("data-s")); this.refreshAnim(); return; }
        const b = el.closest("button[data-a]") as HTMLElement | null;
        if (!b) return;
        if (b.getAttribute("data-a") === "plus") {
            this.animStop();
            this.aPct = Math.min(100, this.aPct + (10 / Math.max(1, this.simSpan)) * 100);
            this.animFilter(); this.refreshAnim(); return;
        }
        if (this.aPlay) { this.animStop(); this.refreshAnim(); return; }
        if (this.aPct >= 100) this.aPct = 0;
        this.aPlay = true;
        this.aTimer = window.setInterval(() => {
            this.aPct = Math.min(100, this.aPct + Math.max(1, Math.round(this.aSpeed * 3)));
            if (this.aPct >= 100) this.animStop();
            this.animFilter(); this.refreshAnim();
        }, 420);
        this.refreshAnim();
    }

    private renderFiltros(): void {`;
rep('\n    private renderFiltros(): void {', fn);
fs.writeFileSync(F + 'src/visual.ts', ts);

let c = fs.readFileSync(F + 'capabilities.json', 'utf8');
if (!c.includes('{ "value": "simanim", "displayName": "Simulador: animación" }')) { console.log('NO ENCONTRADO caps'); process.exit(1); }
c = c.replace('{ "value": "simanim", "displayName": "Simulador: animación" }', '{ "value": "simanim", "displayName": "Simulador: animación" },\n                            { "value": "simall", "displayName": "Simulador: deslizadores y animación" }');
fs.writeFileSync(F + 'capabilities.json', c);
let st = fs.readFileSync(F + 'src/settings.ts', 'utf8');
if (!st.includes('{ value: "simanim", displayName: "Simulador: animación" }')) { console.log('NO ENCONTRADO settings'); process.exit(1); }
st = st.replace('{ value: "simanim", displayName: "Simulador: animación" }', '{ value: "simanim", displayName: "Simulador: animación" },\n            { value: "simall", displayName: "Simulador: deslizadores y animación" }');
fs.writeFileSync(F + 'src/settings.ts', st);

let l = fs.readFileSync(F + 'style/visual.less', 'utf8');
l += `
.fls-all { position: relative; display: block; padding: 0; background: transparent; border: 0; border-radius: 0; overflow: visible; }
.fls-all .sl { position: absolute; left: 0; right: 0; top: 0; height: 40px; }
.fls-all .rs { position: absolute; top: 12px; width: 576px; height: 22px; cursor: pointer; touch-action: none; outline: none; user-select: none; }
.fls-all .rs.a { left: 18px; }
.fls-all .rs.c { left: 638px; }
.fls-all .rs .tk { position: absolute; left: 0; right: 0; top: 8px; height: 6px; border-radius: 4px; background: var(--bd); }
.fls-all .rs .th { position: absolute; top: 2px; width: 18px; height: 18px; margin-left: -9px; border-radius: 50%; background: var(--c); box-shadow: 0 0 0 0 transparent; transition: box-shadow .12s; }
.fls-all .rs:hover .th, .fls-all .rs:focus .th, .fls-all .rs.drag .th { box-shadow: 0 0 0 5px color-mix(in srgb, var(--c) 28%, transparent); }
.fls-all .an { position: absolute; left: 0; right: 0; bottom: 0; height: 72px; display: flex; flex-direction: row; align-items: stretch; gap: 12px; }
.fls-all .an .play { position: relative; flex: 1; border: 0; border-radius: 12px; background: #003366; color: #fff; font-size: 14.4px; font-weight: 900; letter-spacing: .05em; cursor: pointer; overflow: hidden; }
.fls-all .an .play .fill { position: absolute; left: 0; top: 0; bottom: 0; background: #0b5aa8; }
.fls-all .an .play .pt { position: relative; }
.fls-all .an .play:hover { filter: brightness(1.2); }
.fls-all .an .plus { width: 100px; border: 1px solid var(--act2b); border-radius: 12px; background: var(--act2); color: var(--tx); font-size: 14.4px; font-weight: 700; cursor: pointer; }
.fls-all .an .plus:hover { filter: brightness(1.2); }
.fls-all .an .spd { flex: 1; display: flex; align-items: center; justify-content: space-between; padding: 0 12px; background: var(--in); border: 1px solid var(--bd); border-radius: 12px; font-size: 14.4px; color: var(--mu); }
.fls-all .an .chs { display: flex; gap: 6px; }
.fls-all .an .sc { padding: 5px 11px; border-radius: 8px; border: 1px solid var(--act2b); background: var(--act2); color: var(--mu); font-size: 13.2px; font-weight: 700; cursor: pointer; }
.fls-all .an .sc.on { color: var(--c); border-color: var(--c); background: color-mix(in srgb, var(--c) 16%, transparent); }
`;
fs.writeFileSync(F + 'style/visual.less', l);
const p = JSON.parse(fs.readFileSync(F + 'pbiviz.json', 'utf8'));
p.visual.version = '1.6.0.0'; p.version = '1.6.0.0';
fs.writeFileSync(F + 'pbiviz.json', JSON.stringify(p, null, 2));
console.log('ok');
