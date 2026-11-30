import type { LocalizedText } from "@handyweb/core";

export const strings = {
    direction: { fa: "سو", en: "Direction" },
    csvToTsv: { fa: "CSV به TSV", en: "CSV to TSV" },
    tsvToCsv: { fa: "TSV به CSV", en: "TSV to CSV" },
    strict: {
        fa: "TSV بی‌گیومه (تب و خط تازه به فاصله)",
        en: "TSV without quotes (tabs and line breaks to spaces)",
    },
    replaced: { fa: "خانه‌هایی که تب یا خط تازه داشتند", en: "Cells that had tabs or line breaks" },
    note: {
        fa: "جداکننده CSV ورودی (ویرگول یا نقطه‌ویرگول) خودکار شناخته می‌شود. TSV را می‌توانید مستقیم در Excel یا Google Sheets بچسبانید.",
        en: "The tool finds the CSV delimiter (comma or semicolon) by itself. You can paste TSV directly into Excel or Google Sheets.",
    },
} as const satisfies Record<string, LocalizedText>;
