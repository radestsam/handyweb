import type { LocalizedText } from "@handyweb/core";

export const strings = {
    input: { fa: "عددها", en: "Numbers" },
    hint: {
        fa: "دست‌کم دو عدد صحیح، جدا با فاصله، ویرگول یا خط تازه.",
        en: "At least two whole numbers, separated by spaces, commas, or new lines.",
    },
    gcd: { fa: "ب.م.م (بزرگ‌ترین مقسوم‌علیه مشترک)", en: "GCD (greatest common divisor)" },
    lcm: { fa: "ک.م.م (کوچک‌ترین مضرب مشترک)", en: "LCM (least common multiple)" },
    coprime: {
        fa: "ب.م.م برابر ۱ است، پس این عددها نسبت به هم اول‌اند.",
        en: "The GCD is 1, so these numbers are coprime.",
    },
} as const satisfies Record<string, LocalizedText>;
