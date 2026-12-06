import type { Locale, LocalizedText } from "@handyweb/core";
import type { PrimeMode } from "./logic";

export const strings = {
    mode: { fa: "کار", en: "Task" },
    number: { fa: "عدد", en: "Number" },
    from: { fa: "از", en: "From" },
    to: { fa: "تا", en: "To" },
    prime: { fa: "عدد اول است.", en: "is a prime number." },
    notPrime: { fa: "عدد اول نیست.", en: "is not a prime number." },
    factors: { fa: "عوامل اول", en: "Prime factors" },
    previous: { fa: "عدد اول قبلی", en: "Previous prime" },
    next: { fa: "عدد اول بعدی", en: "Next prime" },
    none: { fa: "ندارد", en: "None" },
    noFactors: {
        fa: "برای عددهای بزرگ‌تر از ۱۰ به توان ۱۲، عوامل اول نشان داده نمی‌شوند.",
        en: "Factors are not shown for numbers above 10 to the power of 12.",
    },
    primes: { fa: "اعداد اول", en: "Prime numbers" },
} as const satisfies Record<string, LocalizedText>;

export const modeLabels: Record<PrimeMode, LocalizedText> = {
    check: { fa: "تشخیص عدد اول", en: "Check a Number" },
    range: { fa: "لیست اعداد اول", en: "List Primes in a Range" },
};

export function countText(count: number, shown: number, locale: Locale): string {
    const fmt = (n: number) => n.toLocaleString(locale === "fa" ? "fa-IR" : "en");
    if (locale === "fa") {
        const base = `${fmt(count)} عدد اول در این بازه هست.`;
        return shown < count ? `${base} ${fmt(shown)} عدد نخست نشان داده شده است.` : base;
    }
    const base = `${fmt(count)} ${count === 1 ? "prime" : "primes"} in this range.`;
    return shown < count ? `${base} The first ${fmt(shown)} are shown.` : base;
}
