import type { LocalizedText } from "@handyweb/core";

export const strings = {
    patterns: { fa: "الگوهای glob (هر خط یکی)", en: "Glob patterns (one on each line)" },
    patternsHint: {
        fa: "! در آغاز خط بیرون می‌گذارد و # توضیح است. الگوهای پسین بر پیشین برتری دارند.",
        en: "! at the start of a line excludes, and # starts a comment. Later patterns win over earlier ones.",
    },
    dot: { fa: "* فایل‌های نقطه‌دار را هم بگیرد", en: "* also matches dot files" },
    case: { fa: "نادیده گرفتن بزرگی و کوچکی حرف", en: "Ignore case" },
    paths: { fa: "مسیرها (هر خط یکی)", en: "Paths (one on each line)" },
    results: { fa: "برابرها", en: "Matches" },
    match: { fa: "برابر", en: "match" },
    noMatch: { fa: "نابرابر", en: "no match" },
    note: {
        fa: "* درون یک پوشه، ** در هر ژرفا، ? یک نویسه، [a-z] یکی از، و {a,b} یکی از چند گزینه.",
        en: "* stays in one folder, ** goes to any depth, ? is one character, [a-z] is one of, and {a,b} is one of several options.",
    },
} as const satisfies Record<string, LocalizedText>;
