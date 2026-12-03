"use strict";

import powerbi from "powerbi-visuals-api";
import "./../style/visual.less";
import { crearGemelo } from "./gemelo";
import { PaginaDetalle } from "./pagina_detalle";
import { descargar } from "./descarga";

import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;

export class Visual implements powerbi.extensibility.visual.IVisual {
    private root: HTMLElement;
    private host: powerbi.extensibility.visual.IVisualHost;
    private det: PaginaDetalle | null = null;
    private pend: [string, boolean] | null = null;
    private gem: { update(seg: string, light: boolean): void; destroy(): void } | null = null;

    constructor(options: VisualConstructorOptions) {
        this.host = options.host;
        this.root = document.createElement("div");
        this.root.className = "fls-gem";
        options.element.appendChild(this.root);
    }

    public update(options: VisualUpdateOptions): void {
        const t = options.dataViews && options.dataViews[0] && options.dataViews[0].table, row = t && t.rows && t.rows[0];
        const val = (r: string): string => { const i = row ? t.columns.findIndex(c => c.roles && c.roles[r]) : -1; return i < 0 ? "" : String(row[i] ?? ""); };
        const light = val("tema") === "claro";
        this.root.classList.toggle("light", light);
        const ob: any = options.dataViews && options.dataViews[0] && options.dataViews[0].metadata && options.dataViews[0].metadata.objects;
        if (ob && ob.vista && ob.vista.modo === "detalle") { this.detalle(val("seg") || "-", light); return; }
        if (!this.gem) this.gem = crearGemelo(this.root, (n: string, d: Uint8Array) => this.bajar(n, d), (k: string) => this.guardaTipo(k));
        this.gem.update(val("seg") || "-", light);
    }

    // pasa a la página de detalle el tipo de equipo que se está viendo (si Power BI no permite guardar, el detalle usa el equipo en seguimiento)
    private guardaTipo(k: string): void {
        try { Promise.resolve(this.host.storageV2Service.set("flsGemeloTipo", k + "|" + Date.now())).then(() => undefined, () => undefined); } catch { /* sin almacenamiento */ }
    }

    private detalle(seg: string, light: boolean): void {
        if (this.det) { this.det.update(seg, light, ""); return; }
        const primera = !this.pend;
        this.pend = [seg, light];
        if (!primera) return;
        const abrir = (t: unknown): void => {
            if (this.det || !this.pend) return;
            const [k, h] = String(t || "").split("|");
            this.det = new PaginaDetalle(this.root, (n, d) => this.bajar(n, d));
            this.det.update(this.pend[0], this.pend[1], Date.now() - Number(h) < 18e5 ? k : "");
        };
        window.setTimeout(() => abrir(""), 1200);
        try { Promise.resolve(this.host.storageV2Service.get("flsGemeloTipo")).then(abrir, () => abrir("")); } catch { abrir(""); }
    }

    private bajar(name: string, data: Uint8Array): Promise<boolean> { return descargar(this.host, name, data); }

    public destroy(): void {
        this.pend = null;
        if (this.gem) this.gem.destroy();
        if (this.det) this.det.destroy();
    }
}
