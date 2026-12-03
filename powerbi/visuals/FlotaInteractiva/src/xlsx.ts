"use strict";

// Generador mínimo de .xlsx (sin dependencias) con la misma forma de uso que la librería del HTML original.
// Admite textos, números, fórmulas {t:'n', f, v, z}, formatos de número y anchos de columna.
type Cell = string | number | { f?: string; v: number; z?: string };
interface Sheet { rows: Cell[][]; "!cols"?: { wch: number }[]; }
interface Book { names: string[]; sheets: Sheet[]; }

const x = (s: unknown): string => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const col = (i: number): string => (i >= 26 ? col(Math.floor(i / 26) - 1) : "") + String.fromCharCode(65 + i % 26);

const TAB = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b: Uint8Array): number => { let c = 0xFFFFFFFF; for (const v of b) c = TAB[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };

function zip(files: [string, string][]): Uint8Array {
    const enc = new TextEncoder(), out: number[][] = [], dir: number[][] = []; let off = 0;
    const u2 = (n: number): number[] => [n & 255, (n >> 8) & 255], u4 = (n: number): number[] => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
    for (const [name, txt] of files) {
        const n = enc.encode(name), d = enc.encode(txt), c = u4(crc(d)), z = u4(d.length);
        const h = [...u2(20), ...u2(0x800), ...u2(0), ...u2(0), ...u2(0x21), ...c, ...z, ...z, ...u2(n.length), ...u2(0)];
        out.push([0x50, 0x4B, 3, 4, ...h, ...n], Array.from(d));
        dir.push([0x50, 0x4B, 1, 2, ...u2(20), ...h, ...u2(0), ...u2(0), ...u2(0), ...u4(0), ...u4(off), ...n]);
        off += 30 + n.length + d.length;
    }
    const ds = dir.reduce((a, b) => a + b.length, 0);
    const all = [...out, ...dir, [0x50, 0x4B, 5, 6, 0, 0, 0, 0, ...u2(files.length), ...u2(files.length), ...u4(ds), ...u4(off), 0, 0]];
    const r = new Uint8Array(off + ds + 22); let p = 0;
    for (const a of all) { r.set(a, p); p += a.length; }
    return r;
}

const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const NS = "ht" + "tp://schemas.openxmlformats.org/", MAIN = NS + "spreadsheetml/2006/main", REL = NS + "officeDocument/2006/relationships", PK = NS + "package/2006/";

export const XLSX = {
    utils: {
        book_new: (): Book => ({ names: [], sheets: [] }),
        aoa_to_sheet: (rows: Cell[][]): Sheet => ({ rows }),
        book_append_sheet: (b: Book, s: Sheet, n: string): void => { b.names.push(n); b.sheets.push(s); }
    },
    // [nombre, filas, anchos de columna]
    libro(hojas: [string, Cell[][], number[]][]): Uint8Array {
        const b = XLSX.utils.book_new();
        hojas.forEach(([n, a, w]) => { const s = XLSX.utils.aoa_to_sheet(a); s["!cols"] = w.map(v => ({ wch: v })); XLSX.utils.book_append_sheet(b, s, n); });
        return XLSX.write(b);
    },
    write(b: Book, _o?: unknown): Uint8Array {
        const fm: string[] = [], st = (z?: string): number => { if (!z || z === "General") return 0; let i = fm.indexOf(z); if (i < 0) i = fm.push(z) - 1; return i + 1; };
        const cell = (v: Cell, r: string): string => {
            if (v === "" || v === null || v === undefined) return "";
            if (typeof v === "string") return `<c r="${r}" t="inlineStr"><is><t xml:space="preserve">${x(v)}</t></is></c>`;
            if (typeof v === "number") return isFinite(v) ? `<c r="${r}"><v>${v}</v></c>` : "";
            return `<c r="${r}" s="${st(v.z)}">${v.f ? `<f>${x(v.f)}</f>` : ""}<v>${isFinite(v.v) ? v.v : 0}</v></c>`;
        };
        const sh = b.sheets.map(s => `${H}<worksheet xmlns="${MAIN}">` + (s["!cols"] ? "<cols>" + s["!cols"].map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${c.wch}" customWidth="1"/>`).join("") + "</cols>" : "") +
            "<sheetData>" + s.rows.map((r, i) => `<row r="${i + 1}">${r.map((v, j) => cell(v, col(j) + (i + 1))).join("")}</row>`).join("") + "</sheetData></worksheet>");
        const styles = `${H}<styleSheet xmlns="${MAIN}">` + (fm.length ? `<numFmts count="${fm.length}">${fm.map((z, i) => `<numFmt numFmtId="${164 + i}" formatCode="${x(z)}"/>`).join("")}</numFmts>` : "") +
            '<fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs>' +
            `<cellXfs count="${fm.length + 1}"><xf numFmtId="0" xfId="0"/>${fm.map((_, i) => `<xf numFmtId="${164 + i}" xfId="0" applyNumberFormat="1"/>`).join("")}</cellXfs></styleSheet>`;
        const ct = "application/vnd.openxmlformats-officedocument.spreadsheetml.";
        return zip([
            ["[Content_Types].xml", `${H}<Types xmlns="${PK}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${ct}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${ct}styles+xml"/>${sh.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${ct}worksheet+xml"/>`).join("")}</Types>`],
            ["_rels/.rels", `${H}<Relationships xmlns="${PK}relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
            ["xl/workbook.xml", `${H}<workbook xmlns="${MAIN}" xmlns:r="${REL}"><sheets>${b.names.map((n, i) => `<sheet name="${x(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets><calcPr fullCalcOnLoad="1"/></workbook>`],
            ["xl/_rels/workbook.xml.rels", `${H}<Relationships xmlns="${PK}relationships">${b.names.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${REL}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${b.names.length + 1}" Type="${REL}/styles" Target="styles.xml"/></Relationships>`],
            ["xl/styles.xml", styles],
            ...sh.map((s, i): [string, string] => [`xl/worksheets/sheet${i + 1}.xml`, s])
        ]);
    }
};
