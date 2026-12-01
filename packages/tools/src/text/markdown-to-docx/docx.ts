import { makeZip } from "@handyweb/core/files";

/**
 * A small writer for the parts of a DOCX file that this tool needs. A DOCX is
 * a ZIP of XML parts, so no library is used. The element order inside each
 * property group follows the order of the Open XML schema, because Word is
 * strict about it.
 */

const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";

/** Escapes text for an XML text node or an attribute. */
export function xml(text: string): string {
    return (
        text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            // Characters that XML 1.0 does not allow.
            .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, "")
    );
}

const RTL_LETTER = /[֐-ࣿיִ-﷿ﹰ-﻿]/;
const LETTER = /\p{L}/u;

/** True when the first letter of the text is right-to-left (Persian, Arabic, Hebrew). */
export function startsRtl(text: string): boolean {
    for (const char of text) if (LETTER.test(char)) return RTL_LETTER.test(char);
    return false;
}

/** Splits text into runs of right-to-left text and runs of other text. */
export function segments(text: string): { text: string; rtl: boolean }[] {
    const out: { text: string; rtl: boolean }[] = [];
    const pattern = new RegExp(
        `${RTL_LETTER.source}+(?:[\\s\\d.,:;!?()\\-\\u00AB\\u00BB\\u060C\\u061B\\u061F\\u200C\\u200F]*${RTL_LETTER.source}+)*`,
        "g",
    );
    let last = 0;
    for (const match of text.matchAll(pattern)) {
        if (match.index > last) out.push({ text: text.slice(last, match.index), rtl: false });
        out.push({ text: match[0], rtl: true });
        last = match.index + match[0].length;
    }
    if (last < text.length) out.push({ text: text.slice(last), rtl: false });
    return out;
}

export interface RunStyle {
    bold?: boolean;
    italic?: boolean;
    strike?: boolean;
    code?: boolean;
    link?: boolean;
    /** The size in half-points, for headings. */
    size?: number;
    color?: string;
}

/** One run of text. `rtl` marks right-to-left text, which Word styles with the complex-script properties. */
export function run(text: string, style: RunStyle, rtl: boolean): string {
    if (text === "") return "";
    const props: string[] = [];
    if (style.link) props.push('<w:rStyle w:val="Hyperlink"/>');
    if (style.code) props.push('<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/>');
    if (style.bold) props.push("<w:b/>", ...(rtl ? ["<w:bCs/>"] : []));
    if (style.italic) props.push("<w:i/>", ...(rtl ? ["<w:iCs/>"] : []));
    if (style.strike) props.push("<w:strike/>");
    if (style.color) props.push(`<w:color w:val="${style.color}"/>`);
    if (style.size) props.push(`<w:sz w:val="${style.size}"/>`, `<w:szCs w:val="${style.size}"/>`);
    if (style.code) props.push('<w:shd w:val="clear" w:color="auto" w:fill="F3F4F6"/>');
    if (rtl) props.push("<w:rtl/>");
    const parts = text.split("\t");
    const content = parts
        .map((part) => (part === "" ? "" : `<w:t xml:space="preserve">${xml(part)}</w:t>`))
        .join("<w:tab/>");
    return `<w:r>${props.length > 0 ? `<w:rPr>${props.join("")}</w:rPr>` : ""}${content}</w:r>`;
}

/** The text as runs, one for each script change, in the style. */
export function runs(text: string, style: RunStyle): string {
    return segments(text.replace(/\n/g, " "))
        .map((part) => run(part.text, style, part.rtl))
        .join("");
}

export const LINE_BREAK = "<w:r><w:br/></w:r>";

export interface ParagraphOptions {
    style?: string | undefined;
    /** A list: the number of the list and its level. */
    list?: { id: number; level: number } | undefined;
    bidi?: boolean | undefined;
    /** Left indent in twentieths of a point. The left side is the start side in a right-to-left paragraph. */
    indent?: number | undefined;
    hanging?: number | undefined;
    quote?: boolean | undefined;
    rule?: boolean | undefined;
    keepNext?: boolean | undefined;
    align?: "left" | "center" | "right" | undefined;
    /** Space after the paragraph, in twentieths of a point. */
    after?: number | undefined;
    shade?: string | undefined;
}

export function paragraph(content: string, options: ParagraphOptions = {}): string {
    const props: string[] = [];
    if (options.style) props.push(`<w:pStyle w:val="${options.style}"/>`);
    if (options.keepNext) props.push("<w:keepNext/>");
    if (options.list)
        props.push(
            `<w:numPr><w:ilvl w:val="${options.list.level}"/><w:numId w:val="${options.list.id}"/></w:numPr>`,
        );
    if (options.quote && !options.rule)
        props.push(
            '<w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="9CA3AF"/></w:pBdr>',
        );
    if (options.rule)
        props.push(
            '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="9CA3AF"/></w:pBdr>',
        );
    if (options.shade)
        props.push(`<w:shd w:val="clear" w:color="auto" w:fill="${options.shade}"/>`);
    if (options.bidi) props.push("<w:bidi/>");
    if (options.after !== undefined) props.push(`<w:spacing w:after="${options.after}"/>`);
    if (options.indent !== undefined || options.hanging !== undefined)
        props.push(
            `<w:ind w:left="${options.indent ?? 0}"${options.hanging ? ` w:hanging="${options.hanging}"` : ""}/>`,
        );
    if (options.align) props.push(`<w:jc w:val="${options.align}"/>`);
    return `<w:p>${props.length > 0 ? `<w:pPr>${props.join("")}</w:pPr>` : ""}${content}</w:p>`;
}

export function hyperlink(id: string, content: string): string {
    return `<w:hyperlink r:id="${id}" w:history="1">${content}</w:hyperlink>`;
}

const BORDER = (name: string) =>
    `<w:${name} w:val="single" w:sz="4" w:space="0" w:color="9CA3AF"/>`;

export interface TableOptions {
    columns: number;
    bidi: boolean;
    /** Each row is a list of cell contents, as paragraph XML. */
    rows: string[][];
}

export function table(options: TableOptions): string {
    const width = Math.floor(9026 / Math.max(1, options.columns));
    const grid = Array.from({ length: options.columns }, () => `<w:gridCol w:w="${width}"/>`).join(
        "",
    );
    const rows = options.rows
        .map((cells, index) => {
            const row = cells
                .map(
                    (content) =>
                        `<w:tc><w:tcPr><w:tcW w:w="${width}" w:type="dxa"/>${index === 0 ? '<w:shd w:val="clear" w:color="auto" w:fill="F3F4F6"/>' : ""}</w:tcPr>${content === "" ? "<w:p/>" : content}</w:tc>`,
                )
                .join("");
            return `<w:tr>${index === 0 ? "<w:trPr><w:tblHeader/></w:trPr>" : ""}${row}</w:tr>`;
        })
        .join("");
    return `<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/>${options.bidi ? "<w:bidiVisual/>" : ""}<w:tblW w:w="5000" w:type="pct"/><w:tblBorders>${["top", "left", "bottom", "right", "insideH", "insideV"].map(BORDER).join("")}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblLook w:val="04A0" w:firstRow="1" w:lastRow="0" w:firstColumn="0" w:lastColumn="0" w:noHBand="0" w:noVBand="1"/></w:tblPr><w:tblGrid>${grid}</w:tblGrid>${rows}</w:tbl>`;
}

const HEADING_SIZES = [36, 30, 26, 24, 22, 22];

function styles(): string {
    const heading = (level: number) =>
        `<w:style w:type="paragraph" w:styleId="Heading${level}"><w:name w:val="heading ${level}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:keepLines/><w:spacing w:before="${level === 1 ? 360 : 240}" w:after="120"/><w:outlineLvl w:val="${level - 1}"/></w:pPr><w:rPr><w:b/><w:bCs/><w:sz w:val="${HEADING_SIZES[level - 1]}"/><w:szCs w:val="${HEADING_SIZES[level - 1]}"/></w:rPr></w:style>`;
    return `${XML}<w:styles xmlns:w="${W}"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Arial"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="en-US" w:eastAsia="en-US" w:bidi="fa-IR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>${[1, 2, 3, 4, 5, 6].map(heading).join("")}<w:style w:type="character" w:default="1" w:styleId="DefaultParagraphFont"><w:name w:val="Default Paragraph Font"/><w:uiPriority w:val="1"/><w:semiHidden/></w:style><w:style w:type="character" w:styleId="Hyperlink"><w:name w:val="Hyperlink"/><w:basedOn w:val="DefaultParagraphFont"/><w:rPr><w:color w:val="0563C1"/><w:u w:val="single"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Code"><w:name w:val="Code"/><w:basedOn w:val="Normal"/><w:pPr><w:shd w:val="clear" w:color="auto" w:fill="F3F4F6"/><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr></w:style><w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:uiPriority w:val="99"/><w:semiHidden/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style><w:style w:type="table" w:styleId="TableGrid"><w:name w:val="Table Grid"/><w:basedOn w:val="TableNormal"/><w:tblPr><w:tblCellMar><w:top w:w="40" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="40" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>`;
}

/** The numbering part: one bullet list and one numbered list definition, nine levels each, and one number for each list. */
function numbering(lists: { ordered: boolean; start: number }[]): string {
    const levels = (ordered: boolean) =>
        Array.from({ length: 9 }, (_, level) => {
            const left = 720 * (level + 1);
            const format = ordered
                ? level % 3 === 0
                    ? "decimal"
                    : level % 3 === 1
                      ? "lowerLetter"
                      : "lowerRoman"
                : "bullet";
            const text = ordered ? `%${level + 1}.` : ["•", "◦", "▪"][level % 3];
            const font = ordered
                ? ""
                : '<w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial" w:hint="default"/></w:rPr>';
            return `<w:lvl w:ilvl="${level}"><w:start w:val="1"/><w:numFmt w:val="${format}"/><w:lvlText w:val="${text}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${left}" w:hanging="360"/></w:pPr>${font}</w:lvl>`;
        }).join("");
    const nums = lists
        .map(
            (list, index) =>
                `<w:num w:numId="${index + 1}"><w:abstractNumId w:val="${list.ordered ? 1 : 0}"/>${list.ordered && list.start !== 1 ? `<w:lvlOverride w:ilvl="0"><w:startOverride w:val="${list.start}"/></w:lvlOverride>` : ""}</w:num>`,
        )
        .join("");
    return `${XML}<w:numbering xmlns:w="${W}"><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/>${levels(false)}</w:abstractNum><w:abstractNum w:abstractNumId="1"><w:multiLevelType w:val="hybridMultilevel"/>${levels(true)}</w:abstractNum>${nums}</w:numbering>`;
}

export interface Link {
    id: string;
    href: string;
}

/** Builds the DOCX file from the body XML, the links, and the lists. */
export function buildDocx(
    body: string,
    links: Link[],
    lists: { ordered: boolean; start: number }[],
): Uint8Array {
    const text = (value: string) => new TextEncoder().encode(value);
    const relationships = [
        `<Relationship Id="rIdStyles" Type="${R}/styles" Target="styles.xml"/>`,
        `<Relationship Id="rIdNumbering" Type="${R}/numbering" Target="numbering.xml"/>`,
        `<Relationship Id="rIdSettings" Type="${R}/settings" Target="settings.xml"/>`,
        ...links.map(
            (link) =>
                `<Relationship Id="${link.id}" Type="${R}/hyperlink" Target="${xml(link.href)}" TargetMode="External"/>`,
        ),
    ].join("");
    return makeZip([
        {
            name: "[Content_Types].xml",
            data: text(
                `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/></Types>`,
            ),
        },
        {
            name: "_rels/.rels",
            data: text(
                `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/></Relationships>`,
            ),
        },
        {
            name: "word/_rels/document.xml.rels",
            data: text(
                `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${relationships}</Relationships>`,
            ),
        },
        { name: "word/styles.xml", data: text(styles()) },
        { name: "word/numbering.xml", data: text(numbering(lists)) },
        {
            name: "word/settings.xml",
            data: text(
                `${XML}<w:settings xmlns:w="${W}"><w:defaultTabStop w:val="720"/><w:themeFontLang w:val="en-US" w:bidi="fa-IR"/></w:settings>`,
            ),
        },
        {
            name: "word/document.xml",
            data: text(
                `${XML}<w:document xmlns:w="${W}" xmlns:r="${R}"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`,
            ),
        },
    ]);
}
