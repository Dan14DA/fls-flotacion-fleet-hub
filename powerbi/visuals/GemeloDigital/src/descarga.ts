"use strict";
// Descarga de archivos. El mismo archivo se usa en FlotaInteractiva y GemeloDigital.
import powerbi from "powerbi-visuals-api";

const BLOQUEO = "Descargas bloqueadas. Un administrador de Power BI debe activar «Allow downloads from custom visuals».";

// Power BI guarda el archivo; solo admite algunos tipos (xlsx, csv, json, txt, pdf, xml). Devuelve false si se canceló; da error si está bloqueado.
export async function descargar(host: powerbi.extensibility.visual.IVisualHost, name: string, data: Uint8Array): Promise<boolean> {
    const ds = host.downloadService;
    let st: powerbi.PrivilegeStatus | undefined;
    try { st = await ds.exportStatus(); } catch { /* sin dato: se intenta igual */ }
    if (st === powerbi.PrivilegeStatus.DisabledByAdmin) throw new Error(BLOQUEO);
    if (st === powerbi.PrivilegeStatus.NotSupported) throw new Error("Esta versión de Power BI no permite descargar desde aquí.");
    const ext = name.slice(name.lastIndexOf(".") + 1);
    let content: string, type = ext;
    if (ext === "xlsx") {
        let s = ""; for (let i = 0; i < data.length; i += 0x8000) s += String.fromCharCode(...data.subarray(i, i + 0x8000));
        content = btoa(s); type = "base64";
    } else content = new TextDecoder("utf-8", { ignoreBOM: true }).decode(data);
    const r = await ds.exportVisualsContentExtended(content, name, type, "Archivo " + ext);
    return !!(r && r.downloadCompleted);
}

// CSV con ; y BOM, apto para Excel en español
export function csv(rows: (string | number)[][], sep = ";"): Uint8Array {
    const c = (v: string | number): string => { const s = String(v); return s.includes(sep) || /["\n]/.test(s) ? "\"" + s.replace(/"/g, "\"\"") + "\"" : s; };
    return new TextEncoder().encode("﻿" + rows.map(r => r.map(c).join(sep)).join("\r\n"));
}
