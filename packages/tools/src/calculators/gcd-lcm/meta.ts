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
        fa: "محاسبه ب.م.م و ک.م.م دو یا چند عدد",
        en: "GCD and LCM Calculator, Also Called GCF and HCF",
    },
    description: {
        fa: "محاسبه ب.م.م (بزرگ‌ترین مقسوم‌علیه مشترک) و ک.م.م (کوچک‌ترین مضرب مشترک) دو یا چند عدد. عددها را با فاصله یا ویرگول بنویسید. عددهای خیلی بزرگ هم دقیق حساب می‌شوند.",
        en: "Find the GCD (also called GCF or HCF) and the LCM of two or more numbers. Type them with commas or spaces. Very large numbers stay exact.",
    },
    keywords: {
        fa: [
            "ب م م و ک م م",
            "محاسبه ب م م",
            "محاسبه ک م م",
            "بزرگترین مقسوم علیه مشترک",
            "کوچکترین مضرب مشترک",
        ],
        en: [
            "lcm calculator",
            "gcf calculator",
            "gcd calculator",
            "greatest common factor",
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
        fa: "فقط عدد صحیح. تا ۱۰۰ عدد، هر کدام تا ۱۰۰۰ رقم. علامت منفی نتیجه را عوض نمی‌کند.",
        en: "Whole numbers only. Up to 100 numbers, each up to 1000 digits long. A minus sign does not change the result.",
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
                    fa: "ب.م.م را با دست چطور پیدا کنیم؟",
                    en: "How do you find the GCD by hand?",
                },
                answer: {
                    fa: "عدد بزرگ‌تر را بر کوچک‌تر تقسیم کنید و باقی‌مانده را نگه دارید. حالا عدد کوچک‌تر را بر باقی‌مانده تقسیم کنید و همین کار را ادامه دهید تا باقی‌مانده صفر شود. آخرین مقسوم‌علیه، ب.م.م است. برای ۴۸ و ۱۸: ۴۸ بر ۱۸ باقی‌مانده ۱۲ دارد، ۱۸ بر ۱۲ باقی‌مانده ۶، و ۱۲ بر ۶ باقی‌مانده صفر. پس ب.م.م برابر ۶ است.",
                    en: "Divide the larger number by the smaller one and keep the remainder. Then divide the smaller number by that remainder, and go on until the remainder is zero. The last divisor is the GCD. For 48 and 18: 48 ÷ 18 leaves 12, 18 ÷ 12 leaves 6, and 12 ÷ 6 leaves 0. So the GCD is 6.",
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
