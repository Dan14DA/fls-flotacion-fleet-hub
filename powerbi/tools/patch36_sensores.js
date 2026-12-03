// Parche 36: Sensores: abrir la tarjeta de un equipo lo deja en seguimiento y enciende los botones de salto (Gemelo y Base instalada). Se aplica una vez.
const fs = require('fs'), R = __dirname + '/../';
const go = (f, L) => { let s = fs.readFileSync(R + f, 'utf8').replace(/\r\n/g, '\n'); for (const [a, b, n = 1] of L) { if (s.split(a).length !== n + 1) throw new Error(f + ': hay ' + (s.split(a).length - 1) + ' de ' + a.slice(0, 80)); s = s.split(a).join(b); } return () => fs.writeFileSync(R + f, s); };
if (fs.readFileSync(R + 'tools/build.js', 'utf8').includes('Ver en Gemelo digital')) { console.log('ya aplicado'); process.exit(0); }
const w = [go('visuals/FlotaInteractiva/src/visual.ts', [
  ['        if (units.some(u => u.tag === seg)) units = units.filter(u => u.tag === seg);\n        if (seg !== this.senSeg) { this.senSeg = seg; this.senF = ', `        // si se eligio aqui (abriendo su tarjeta) se siguen viendo todos, con su detalle abierto
        const mio = this.senMine.has(seg), antes = this.senSeg;
        if (!mio && units.some(u => u.tag === seg)) units = units.filter(u => u.tag === seg);
        if (seg !== antes) {
            this.senSeg = seg;
            // se solto con la ✕ de arriba: se cierra el detalle que lo habia elegido
            if (seg === "-" && this.senMine.has(antes) && this.senPend !== "abrir") { const s = this.senU.find(u => u.id === this.senSel); if (s && s.tag === antes) this.senClose(false); }
            if (seg === this.senPick || seg === "-") this.senPend = "";
        }
        if (seg !== antes && !mio && !this.senMine.has(antes)) { this.senF = `],
  ['        this.senPaint();\n    }\n\n    private senBuild(): void {', `        this.senPaint();
        this.senJump();
    }
    private senMine = new Set<string>();
    private senPick = "";
    private senPend = "";
    // texto junto a los botones nativos de salto
    private senJump(): void {
        const j = this.root.querySelector("#sd-jump") as HTMLElement | null;
        if (j) this.setHtml(j, this.senSeg !== "-" ? "Abrir <b>" + esc(this.senSeg) + "</b>:" : this.senPend === "abrir" ? "Eligiendo…" : "Abre un equipo para verlo en:");
    }

    private senBuild(): void {`],
  ['`<div class="sd-note">Valores simulados', '`<div class="sd-note"><span>Valores simulados'],
  ['Los equipos con falla activa evolucionan solos.</div>`', 'Los equipos con falla activa evolucionan solos.</span><span id="sd-jump"></span></div>`'],
  ['if (this.senSel === id) this.senClose(); else this.senOpen(id); }', `if (this.senSel === id) this.senClose(); else {
                this.senOpen(id);
                const u = this.senU.find(x => x.id === id);
                if (u && u.tag !== this.senSeg) { this.senMine.add(u.tag); this.senPick = u.tag; this.senPend = "abrir"; this.follow(u.tag); this.senJump(); }
            } }`],
  ['    private senClose(): void {\n', `    // cerrar el detalle suelta el equipo solo si se habia elegido aqui
    private senClose(soltar = true): void {
        const u = this.senU.find(x => x.id === this.senSel);
        if (soltar && u && this.senMine.has(u.tag) && (this.senSeg === u.tag || this.senPend === "abrir")) { this.senPend = "cerrar"; this.follow(NADIE); }
`],
  ['<button class="sd-btn pri" type="button" data-a="gem">Abrir en Gemelo digital</button><button class="sd-btn" type="button" data-a="fleet">Ver en Base instalada</button>', ''],
]), go('visuals/FlotaInteractiva/style/visual.less', [
  ['.fls-sen .sd-note { font-size: calc(var(--fs) * 10px); color: var(--sd-sub); padding: 0 14px 8px; }', `.fls-sen .sd-note { font-size: calc(var(--fs) * 10px); color: var(--sd-sub); flex: none; height: 58px; display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 0 506px 0 14px; border-top: 1px solid var(--tw-line); }
.fls-sen #sd-jump { white-space: nowrap; font-size: calc(var(--fs) * 11px); } .fls-sen #sd-jump b { color: var(--w); font-family: Consolas, monospace; }`],
  ['.fls-sen .sd-drawer { position: absolute; top: 53px; right: 0; bottom: 0;', '.fls-sen .sd-drawer { position: absolute; top: 53px; right: 0; bottom: 58px;'],
]), go('visuals/FlotaInteractiva/pbiviz.json', [['1.21.0.0', '1.22.0.0', 2]]),
go('tools/build.js', [["      btn('Cerrar ✕', 1794, 152, 88, 27, 40, { action: 'Back',", `      // saltos sobre la franja inferior del visual, bajo el panel del equipo
      btn('Ver en Gemelo digital', 1494, 1214, 194, 34, 41, { size: 9, radius: 10, bold: true, page: PG.gem, key: 'go' }),
      btn('Ver en Base instalada', 1694, 1214, 190, 34, 42, { size: 9, radius: 10, bold: true, page: PG.p1, key: 'go' }),
      btn('Cerrar ✕', 1794, 152, 88, 27, 40, { action: 'Back',`]]),
go('tools/patch27_seguimiento.js', [["visual('7f7f7f7f7f7f7f7f7f06', 'syncrx',", "visual('7f7f7f7f7f7f7f7f7f06', 'syncrt',"]])];
w.forEach(f => f()); console.log('ok');
