"use strict";

import { TW_DETAIL } from "./datos3d";
import { crearDetalle } from "./detalle";
import { setH } from "./util";

// Página "Detalle Modelo 3D": solo el visor con despiece, hasta el menú inferior.
export class PaginaDetalle {
    private det: any = null;
    private key = "";
    private seg: string | null = null;
    private light = false;

    constructor(private root: HTMLElement, private bajar: (n: string, d: Uint8Array) => Promise<boolean>) {
        root.classList.add("solo-det");
        setH(root, `<div class="twd-box"><div class="twd-head"><b>🧊 Detalle Modelo 3D</b><select id="td-eq" aria-label="Equipo">${Object.keys(TW_DETAIL).map(k => `<option value="${k}">${TW_DETAIL[k].title}</option>`).join("")}</select><em id="td-ctx"></em><small>selección de repuestos para mantención</small></div><div class="twd"></div></div>`);
        (root.querySelector("#td-eq") as HTMLSelectElement).onchange = e => this.ver((e.target as HTMLSelectElement).value);
    }

    // inicial: tipo que se estaba viendo en la hoja Gemelo (si se pudo leer)
    public update(seg: string, light: boolean, inicial: string): void {
        this.light = light;
        if (this.det) this.det.tema(light);
        if (seg === this.seg) return;
        const primera = this.seg === null;
        this.seg = seg;
        const p = seg.split("|"), k = p[3] || "";
        (this.root.querySelector("#td-ctx") as HTMLElement).textContent = k ? `${p[0]} · ${p[1]} · TR ${p[2]}%` : "";
        if (primera && TW_DETAIL[inicial]) this.ver(inicial); else if (TW_DETAIL[k]) this.ver(k); else if (!this.key) this.ver("wemco_ii");
    }

    private ver(k: string): void {
        if (k === this.key) return;
        this.key = k;
        (this.root.querySelector("#td-eq") as HTMLSelectElement).value = k;
        if (this.det) this.det.destroy();
        const D = TW_DETAIL[k];
        this.det = crearDetalle(this.root.querySelector(".twd"), D.spec, D.flows, this.light, this.bajar);
    }

    public destroy(): void { if (this.det) this.det.destroy(); }
}
