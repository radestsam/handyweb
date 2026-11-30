import type { Locale } from "@handyweb/core";
import type { Token } from "./explain";

/* Sentences that explain each kind of regex token, in Persian and English. */

const ESCAPE_CLASSES: Record<string, { fa: string; en: string }> = {
    d: { fa: "یک رقم (۰ تا ۹ لاتین)", en: "One digit (0 to 9)" },
    D: { fa: "یک نویسه که رقم نیست", en: "One character that is not a digit" },
    w: { fa: "یک حرف لاتین، رقم یا _", en: "One Latin letter, digit, or _" },
    W: {
        fa: "یک نویسه که حرف لاتین، رقم یا _ نیست",
        en: "One character that is not a Latin letter, digit, or _",
    },
    s: {
        fa: "یک فاصله سفید (فاصله، تب، خط تازه)",
        en: "One white-space character (space, tab, line break)",
    },
    S: { fa: "یک نویسه که فاصله سفید نیست", en: "One character that is not white space" },
};

const CONTROLS: Record<string, { fa: string; en: string }> = {
    n: { fa: "خط تازه (\\n)", en: "A line feed (\\n)" },
    r: { fa: "بازگشت نورد (\\r)", en: "A carriage return (\\r)" },
    t: { fa: "تب (\\t)", en: "A tab (\\t)" },
    f: { fa: "پیشروی صفحه (\\f)", en: "A form feed (\\f)" },
    v: { fa: "تب عمودی (\\v)", en: "A vertical tab (\\v)" },
    "0": { fa: "نویسه NUL (\\0)", en: "The NUL character (\\0)" },
};

function number(value: number, locale: Locale): string {
    return new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en").format(value);
}

function times(token: Token, locale: Locale): string {
    const min = token.min ?? 0;
    const max = token.max === undefined ? null : token.max;
    const n = (value: number) => number(value, locale);
    if (locale === "fa") {
        const base =
            max === null
                ? min === 0
                    ? "صفر بار یا بیشتر"
                    : `${n(min)} بار یا بیشتر`
                : min === max
                  ? `دقیقا ${n(min)} بار`
                  : `${n(min)} تا ${n(max)} بار`;
        return `بخش پیشین ${base} تکرار شود${token.lazy ? "، تا جای ممکن کمتر" : ""}.`;
    }
    const base =
        max === null
            ? min === 0
                ? "zero or more times"
                : min === 1
                  ? "one or more times"
                  : `${n(min)} or more times`
            : min === max
              ? `exactly ${n(min)} ${min === 1 ? "time" : "times"}`
              : min === 0 && max === 1
                ? "zero or one time (optional)"
                : `${n(min)} to ${n(max)} times`;
    return `Repeat the previous item ${base}${token.lazy ? ", as few times as possible" : ""}.`;
}

export function describeToken(token: Token, locale: Locale): string {
    const fa = locale === "fa";
    switch (token.kind) {
        case "literal":
            return fa
                ? `نویسه‌های «${token.code ?? token.text}» همان‌گونه.`
                : `The text “${token.code ?? token.text}”, exactly.`;
        case "any":
            return fa
                ? "هر نویسه، جز خط تازه (با پرچم s، خط تازه هم)."
                : "Any character except a line break (with the s flag, line breaks too).";
        case "start":
            return fa
                ? "آغاز متن (با پرچم m، آغاز هر خط)."
                : "The start of the text (with the m flag, the start of each line).";
        case "end":
            return fa
                ? "پایان متن (با پرچم m، پایان هر خط)."
                : "The end of the text (with the m flag, the end of each line).";
        case "word-boundary":
            return fa
                ? "مرز واژه: میان یک نویسه \\w و یک نویسه دیگر."
                : "A word boundary: between a \\w character and any other.";
        case "not-word-boundary":
            return fa ? "جایی که مرز واژه نیست." : "A place that is not a word boundary.";
        case "escape-class": {
            const text = ESCAPE_CLASSES[token.code ?? ""];
            return `${text ? text[locale] : token.text}.`;
        }
        case "unicode-property":
            return fa
                ? `یک نویسه ${token.negated ? "بیرون از" : "در"} دسته یونیکد ${token.code} (پرچم u یا v لازم است).`
                : `One character ${token.negated ? "outside" : "in"} the Unicode property ${token.code} (needs the u or v flag).`;
        case "class": {
            const items = (token.items ?? []).join(" ");
            if (fa) return token.negated ? `یک نویسه، جز: ${items}.` : `یک نویسه از: ${items}.`;
            return token.negated
                ? `Any one character except: ${items}.`
                : `One character from: ${items}.`;
        }
        case "group":
            return fa
                ? `آغاز گروه گیرنده ${number(token.index ?? 0, locale)}.`
                : `Start of capture group ${token.index}.`;
        case "named-group":
            return fa
                ? `آغاز گروه گیرنده ${number(token.index ?? 0, locale)} با نام «${token.name}».`
                : `Start of capture group ${token.index}, named "${token.name}".`;
        case "non-capturing":
            return fa
                ? "آغاز گروه بی‌گیرنده (تنها برای کنار هم گذاشتن)."
                : "Start of a non-capturing group (for grouping only).";
        case "lookahead":
            return fa
                ? "نگاه به جلو: پس از اینجا باید این بیاید (بی‌مصرف کردن متن)."
                : "Lookahead: what follows must match this (without using up text).";
        case "negative-lookahead":
            return fa
                ? "نگاه منفی به جلو: پس از اینجا نباید این بیاید."
                : "Negative lookahead: what follows must not match this.";
        case "lookbehind":
            return fa
                ? "نگاه به پشت: پیش از اینجا باید این آمده باشد."
                : "Lookbehind: what comes before must match this.";
        case "negative-lookbehind":
            return fa
                ? "نگاه منفی به پشت: پیش از اینجا نباید این آمده باشد."
                : "Negative lookbehind: what comes before must not match this.";
        case "group-end":
            return fa ? "پایان گروه." : "End of the group.";
        case "alternation":
            return fa
                ? "یا: بخش پیش یا بخش پس از | ."
                : "Or: the part before or the part after the |.";
        case "quantifier":
            return times(token, locale);
        case "backreference":
            return fa
                ? `همان متنی که گروه ${number(token.index ?? 0, locale)} گرفته است.`
                : `The same text that group ${token.index} captured.`;
        case "named-backreference":
            return fa
                ? `همان متنی که گروه «${token.name}» گرفته است.`
                : `The same text that the group "${token.name}" captured.`;
        case "control": {
            const text = CONTROLS[token.code ?? ""];
            return `${text ? text[locale] : token.text}.`;
        }
    }
}

export const FLAG_TEXT: Record<string, { fa: string; en: string }> = {
    d: {
        fa: "d: جای آغاز و پایان هر گروه را هم بده.",
        en: "d: also give the start and end index of each group.",
    },
    g: {
        fa: "g: همه برابرها را بیاب، نه تنها نخستین.",
        en: "g: find every match, not only the first.",
    },
    i: { fa: "i: بزرگی و کوچکی حرف‌ها را نادیده بگیر.", en: "i: ignore upper and lower case." },
    m: {
        fa: "m: ^ و $ آغاز و پایان هر خط‌اند.",
        en: "m: ^ and $ match at the start and end of each line.",
    },
    s: { fa: "s: . خط تازه را هم می‌گیرد.", en: "s: . also matches line breaks." },
    u: {
        fa: "u: الگو یونیکدی است (\\p{…} و نویسه‌های بیرون از BMP).",
        en: "u: Unicode mode (\\p{…} and characters outside the BMP).",
    },
    v: { fa: "v: یونیکد با کلاس‌های گسترده.", en: "v: Unicode mode with extended classes." },
    y: {
        fa: "y: تنها از جای کنونی (lastIndex) بجوی.",
        en: "y: match only at the current position (lastIndex).",
    },
};
