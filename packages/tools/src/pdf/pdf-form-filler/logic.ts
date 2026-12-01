import { safeFileName } from "@handyweb/core/files";
import { ToolFailure } from "@handyweb/core/runtime";
import { openPdf, pdfLib } from "../shared/pdflib";

/** The largest PDF file, in bytes. */
export const MAX_FILE_BYTES = 100_000_000;
/** The most fields that the tool shows. */
export const MAX_FIELDS = 300;

export type FieldInfo =
    | {
          kind: "text";
          name: string;
          value: string;
          multiline: boolean;
          maxLength: number | null;
          readOnly: boolean;
      }
    | { kind: "checkbox"; name: string; checked: boolean; readOnly: boolean }
    | {
          kind: "choice";
          /** A drop-down list or a group of radio buttons: one value. */
          type: "dropdown" | "radio";
          name: string;
          options: string[];
          value: string;
          readOnly: boolean;
      }
    | {
          kind: "list";
          name: string;
          options: string[];
          values: string[];
          readOnly: boolean;
      };

/** The value that the user typed or chose for one field. */
export type FieldValue = string | boolean | string[];

export interface FormInfo {
    pages: number;
    fields: FieldInfo[];
    /** The PDF has more fields than the tool shows. */
    truncated: boolean;
    /** The PDF has fields that the tool cannot fill (buttons, signatures). */
    skipped: number;
}

/** True when the standard fonts of a PDF (WinAnsi, about Latin-1) can draw the text. */
export function isWinAnsi(text: string): boolean {
    return /^[\n\r\t\x20-\x7e\xa0-\xff]*$/.test(text);
}

/** Reads the fillable fields of a PDF. */
export async function readForm(bytes: Uint8Array): Promise<FormInfo> {
    const lib = await pdfLib();
    const document = await openPdf(bytes);
    const form = document.getForm();
    const fields: FieldInfo[] = [];
    let skipped = 0;
    let total = 0;
    for (const field of form.getFields()) {
        const name = field.getName();
        const readOnly = field.isReadOnly();
        total++;
        if (fields.length >= MAX_FIELDS) continue;
        if (field instanceof lib.PDFTextField) {
            fields.push({
                kind: "text",
                name,
                value: field.getText() ?? "",
                multiline: field.isMultiline(),
                maxLength: field.getMaxLength() ?? null,
                readOnly,
            });
        } else if (field instanceof lib.PDFCheckBox) {
            fields.push({ kind: "checkbox", name, checked: field.isChecked(), readOnly });
        } else if (field instanceof lib.PDFDropdown) {
            fields.push({
                kind: "choice",
                type: "dropdown",
                name,
                options: field.getOptions(),
                value: field.getSelected()[0] ?? "",
                readOnly,
            });
        } else if (field instanceof lib.PDFRadioGroup) {
            fields.push({
                kind: "choice",
                type: "radio",
                name,
                options: field.getOptions(),
                value: field.getSelected() ?? "",
                readOnly,
            });
        } else if (field instanceof lib.PDFOptionList) {
            fields.push({
                kind: "list",
                name,
                options: field.getOptions(),
                values: field.getSelected(),
                readOnly,
            });
        } else {
            skipped++;
        }
    }
    return {
        pages: document.getPageCount(),
        fields,
        truncated: total - skipped > fields.length,
        skipped,
    };
}

const badValue = (name: string, en: string, fa: string) =>
    new ToolFailure("invalid-input", {
        fa: `${fa} (فیلد «${name}»)`,
        en: `${en} (field "${name}")`,
    });

/**
 * Fills the fields and returns the new PDF. A text that the standard font
 * cannot draw (Persian, for example) is stored as the value of the field, and
 * the PDF asks the viewer to draw the field itself. A flattened file needs
 * drawn fields, so it accepts only text that the standard font can draw.
 */
export async function fillForm(
    bytes: Uint8Array,
    values: Record<string, FieldValue>,
    flatten: boolean,
): Promise<Uint8Array> {
    const lib = await pdfLib();
    const document = await openPdf(bytes);
    const form = document.getForm();
    let viewerDraws = false;
    for (const [name, value] of Object.entries(values)) {
        const field = form.getFieldMaybe(name);
        if (!field || field.isReadOnly()) continue;
        if (field instanceof lib.PDFTextField && typeof value === "string") {
            const max = field.getMaxLength();
            if (max !== undefined && [...value].length > max)
                throw badValue(
                    name,
                    `The text is longer than ${max} characters.`,
                    `متن از ${max} نویسه بلندتر است.`,
                );
            if (isWinAnsi(value)) {
                if (value === "") field.setText(undefined);
                else field.setText(value);
            } else {
                if (flatten)
                    throw badValue(
                        name,
                        "A flattened PDF accepts only Latin text. Turn off flattening to keep this text.",
                        "PDF یکپارچه فقط متن لاتین می‌پذیرد. برای نگه‌داشتن این متن، یکپارچه‌سازی را خاموش کنید.",
                    );
                field.acroField.setValue(lib.PDFHexString.fromText(value));
                viewerDraws = true;
            }
        } else if (field instanceof lib.PDFCheckBox && typeof value === "boolean") {
            if (value) field.check();
            else field.uncheck();
        } else if (field instanceof lib.PDFDropdown && typeof value === "string") {
            if (value === "") field.clear();
            else if (field.getOptions().includes(value)) field.select(value);
            else
                throw badValue(name, "This choice is not in the list.", "این گزینه در فهرست نیست.");
        } else if (field instanceof lib.PDFRadioGroup && typeof value === "string") {
            if (value === "") field.clear();
            else if (field.getOptions().includes(value)) field.select(value);
            else
                throw badValue(name, "This choice is not in the list.", "این گزینه در فهرست نیست.");
        } else if (field instanceof lib.PDFOptionList && Array.isArray(value)) {
            const options = field.getOptions();
            if (value.some((item) => !options.includes(item)))
                throw badValue(name, "A choice is not in the list.", "یک گزینه در فهرست نیست.");
            if (value.length === 0) field.clear();
            else field.select(value);
        }
    }
    if (viewerDraws) form.acroForm.dict.set(lib.PDFName.of("NeedAppearances"), lib.PDFBool.True);
    if (flatten) {
        try {
            form.flatten();
        } catch {
            throw new ToolFailure("unsupported", {
                fa: "این PDF را نمی‌توان یکپارچه کرد. یکپارچه‌سازی را خاموش کنید.",
                en: "This PDF cannot be flattened. Turn off flattening.",
            });
        }
    }
    return document.save();
}

/** The name of the output file. */
export function filledName(source: string): string {
    const base = source.replace(/\.pdf$/i, "") || "document";
    return safeFileName(`${base}-filled.pdf`);
}
