import type { ToolDefinition } from "@handyweb/core";

export const primeNumbersMeta: ToolDefinition = {
    id: "prime-numbers",
    slug: "prime-numbers",
    aliases: ["prime-number-generator", "prime-checker", "is-it-prime", "prime-factorization"],
    category: "calculators",
    alsoIn: [],
    related: ["gcd-lcm", "number-base"],
    tags: ["prime", "factor", "math"],
    title: { fa: "عددهای اول", en: "Prime Number Checker and Generator" },
    seoTitle: {
        fa: "عددهای اول: بررسی عدد اول و فهرست عددهای اول",
        en: "Prime Number Checker and Generator with Factors",
    },
    description: {
        fa: "ببینید یک عدد اول است یا نه، عامل‌های اول آن را پیدا کنید، یا فهرست عددهای اول یک بازه را بسازید.",
        en: "Check if a number is prime, find its prime factors, or list the prime numbers in a range.",
    },
    keywords: {
        fa: ["عدد اول", "اعداد اول", "تشخیص عدد اول", "تجزیه به عوامل اول", "لیست اعداد اول"],
        en: [
            "prime number checker",
            "prime number generator",
            "is it prime",
            "prime factorization",
            "list of prime numbers",
        ],
    },
    presets: [
        {
            id: "range",
            title: { fa: "فهرست عددهای اول", en: "Prime Number Generator" },
            keywords: { fa: ["لیست اعداد اول"], en: ["prime number generator"] },
            options: { mode: "range" },
        },
    ],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "stable",
    status: "published",
    featured: false,
    inputKinds: ["text"],
    outputKinds: ["text"],
    limits: { maxInputBytes: 100 },
    limitations: {
        fa: "بررسی برای عددهای کمتر از ۱۰ به توان ۲۴. عامل‌ها تا ۱۰ به توان ۱۲. پایان بازه تا ۱۰ میلیون، و فهرست ۱۰٬۰۰۰ عدد نخست را نشان می‌دهد.",
        en: "The check works below 10 to the power of 24. Factors up to 10 to the power of 12. A range ends at 10 million at most, and the list shows the first 10,000 primes.",
    },
    guide: {
        steps: [
            {
                fa: "«بررسی یک عدد» یا «فهرست در بازه» را برگزینید.",
                en: "Choose Check a Number or List a Range.",
            },
            {
                fa: "عدد یا آغاز و پایان بازه را بنویسید.",
                en: "Type the number, or the start and end of the range.",
            },
            { fa: "نتیجه را ببینید و کپی کنید.", en: "Read and copy the result." },
        ],
        faq: [
            {
                question: { fa: "عدد اول چیست؟", en: "What is a prime number?" },
                answer: {
                    fa: "عدد اول عدد صحیح بزرگ‌تر از ۱ است که تنها بر ۱ و خودش بخش‌پذیر است، مانند ۲، ۳، ۵ و ۷. عدد ۱ اول نیست.",
                    en: "A prime number is a whole number above 1 that only 1 and itself divide, such as 2, 3, 5, and 7. The number 1 is not prime.",
                },
            },
            {
                question: {
                    fa: "پاسخ برای عددهای بزرگ دقیق است؟",
                    en: "Is the answer exact for large numbers?",
                },
                answer: {
                    fa: "بله. آزمون میلر-رابین با ۱۳ پایه ثابت برای همه عددهای کمتر از ۱۰ به توان ۲۴ پاسخ دقیق می‌دهد.",
                    en: "Yes. The Miller-Rabin test with 13 fixed bases gives an exact answer for every number below 10 to the power of 24.",
                },
            },
        ],
    },
    example: "97",
};
