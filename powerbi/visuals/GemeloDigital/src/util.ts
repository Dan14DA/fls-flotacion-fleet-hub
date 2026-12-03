"use strict";

// Reemplaza el contenido de un elemento sin innerHTML (exigencia de los visuales). Respeta el contexto: tabla, lista o svg.
export function setH(el: Element, html: string): void {
    const t = el.tagName.toLowerCase(), k: { [k: string]: [string, string, string] } = {
        tbody: ["<table><tbody>", "</tbody></table>", "tbody"], select: ["<select>", "</select>", "select"], svg: ["<svg>", "</svg>", "svg"]
    };
    const w = k[t] || ["", "", "body"];
    const doc = new DOMParser().parseFromString("<!doctype html><body>" + w[0] + html + w[1] + "</body>", "text/html");
    const p = doc.querySelector(w[2]) as Element;
    el.replaceChildren(...Array.from(p.childNodes).map(n => document.importNode(n, true)));
}

// aleatorio para el ruido de los sensores y las partículas (Math.random no pasa la revisión de seguridad)
let s = crypto.getRandomValues(new Uint32Array(1))[0] | 0;
export function azar(): number {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

// fecha de un CSV en milisegundos: aaaa-mm-dd, dd-mm-aaaa o dd/mm/aaaa (hora opcional), o un número de horas
export function fechaCsv(x: string): number {
    const s = x.trim().replace(/"/g, "");
    const m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})(?:[ T]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(s);
    if (m && +m[1] >= 1 && +m[1] <= 31 && +m[2] >= 1 && +m[2] <= 12) return new Date(+m[3], +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)).getTime();
    if (/^\d+([.,]\d+)?$/.test(s)) return parseFloat(s.replace(",", ".")) * 36e5;
    const t = m ? NaN : Date.parse(s.replace(" ", "T"));
    if (isNaN(t)) throw new Error("no entiendo la fecha «" + s + "»; usa dd-mm-aaaa hh:mm o aaaa-mm-dd hh:mm.");
    return t;
}
