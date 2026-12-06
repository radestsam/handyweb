import type { ToolDefinition } from "@handyweb/core";

export const gcdLcmMeta: ToolDefinition = {
    id: "gcd-lcm",
    slug: "gcd-lcm",
    aliases: ["gcd-calculator", "lcm-calculator", "hcf-calculator", "gcf-calculator"],
    category: "calculators",
    alsoIn: [],
    related: ["number-base", "percentage-calculator"],
    tags: ["gcd", "lcm", "math"],
    title: { fa: "محاسبه ب.م.م و ک.م.م", en: "GCD and LCM Calculator" },
    seoTitle: {
        fa: "محاسبه ب.م.م و ک.م.م چند عدد",
        en: "GCD and LCM Calculator for Two or More Numbers",
    },
    description: {
        fa: "بزرگ‌ترین مقسوم‌علیه مشترک (ب.م.م) و کوچک‌ترین مضرب مشترک (ک.م.م) دو یا چند عدد صحیح را پیدا کنید، حتی عددهای خیلی بزرگ.",
        en: "Find the greatest common divisor (GCD) and the least common multiple (LCM) of two or more whole numbers, even very large ones.",
    },
    keywords: {
        fa: ["ب.م.م", "ک.م.م", "محاسبه ب م م", "محاسبه ک م م", "بزرگترین مقسوم علیه مشترک"],
        en: [
            "gcd calculator",
            "lcm calculator",
            "greatest common divisor",
            "least common multiple",
            "hcf calculator",
        ],
    },
    presets: [],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "stable",
    status: "published",
    featured: false,
    inputKinds: ["text"],
    outputKinds: ["text"],
    limits: { maxInputBytes: 110_000 },
    limitations: {
        fa: "تنها عدد صحیح، تا ۱۰۰ عدد و هر عدد تا ۱۰۰۰ رقم. علامت منفی در نتیجه اثری ندارد.",
        en: "Whole numbers only, up to 100 numbers and 1000 digits each. A minus sign does not change the result.",
    },
    guide: {
        steps: [
            {
                fa: "دست‌کم دو عدد بنویسید، جدا با فاصله یا ویرگول.",
                en: "Type at least two numbers, separated by spaces or commas.",
            },
            { fa: "ب.م.م و ک.م.م را ببینید و کپی کنید.", en: "Read and copy the GCD and the LCM." },
        ],
        faq: [
            {
                question: {
                    fa: "ب.م.م و ک.م.م چه رابطه‌ای دارند؟",
                    en: "How are the GCD and the LCM related?",
                },
                answer: {
                    fa: "برای دو عدد مثبت a و b، حاصل‌ضرب ب.م.م و ک.م.م برابر a × b است. برای نمونه ب.م.م ۱۲ و ۱۸ برابر ۶ و ک.م.م آن‌ها ۳۶ است و ۶ × ۳۶ = ۱۲ × ۱۸.",
                    en: "For two positive numbers a and b, the GCD times the LCM equals a × b. For example, the GCD of 12 and 18 is 6, their LCM is 36, and 6 × 36 = 12 × 18.",
                },
            },
            {
                question: {
                    fa: "اگر یکی از عددها صفر باشد چه می‌شود؟",
                    en: "What if one number is zero?",
                },
                answer: {
                    fa: "ب.م.م صفر و هر عدد، خود آن عدد است و ک.م.م برابر صفر است.",
                    en: "The GCD of zero and a number is that number, and the LCM is zero.",
                },
            },
        ],
    },
    example: "12, 18, 30",
};
