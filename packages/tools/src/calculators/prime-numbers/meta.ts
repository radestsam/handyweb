import type { ToolDefinition } from "@handyweb/core";

export const primeNumbersMeta: ToolDefinition = {
    id: "prime-numbers",
    slug: "prime-numbers",
    aliases: ["prime-number-generator", "prime-checker", "is-it-prime", "prime-factorization"],
    category: "calculators",
    alsoIn: [],
    related: ["gcd-lcm", "number-base"],
    tags: ["prime", "factor", "math"],
    title: { fa: "تشخیص عدد اول", en: "Prime Number Checker and Generator" },
    seoTitle: {
        fa: "تشخیص عدد اول، تجزیه به عوامل و لیست اعداد اول",
        en: "Prime Number Checker and Generator with Factors",
    },
    description: {
        fa: "ببینید عددی اول است یا مرکب، آن را به عوامل اول تجزیه کنید و عدد اول بعدی را پیدا کنید. لیست اعداد اول ۱ تا ۱۰۰، ۱ تا ۱۰۰۰ یا هر بازه دیگری را هم بسازید.",
        en: "Is it a prime number? Type it to find out, see its prime factorization, and get the next prime. Or list all prime numbers from 1 to 100, 1000, or any range.",
    },
    keywords: {
        fa: [
            "تشخیص عدد اول",
            "اعداد اول",
            "اعداد اول ۱ تا ۱۰۰",
            "تجزیه به عوامل اول",
            "لیست اعداد اول",
            "عدد اول چیست",
        ],
        en: [
            "prime number checker",
            "is it prime",
            "prime factorization calculator",
            "prime number generator",
            "list of prime numbers",
            "prime numbers 1 to 100",
        ],
    },
    presets: [
        {
            id: "range",
            title: { fa: "لیست اعداد اول", en: "Prime Number Generator" },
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
        fa: "تشخیص عدد اول برای عددهای کمتر از ۱۰ به توان ۲۴ کار می‌کند و تجزیه به عوامل اول تا ۱۰ به توان ۱۲. بازه حداکثر تا ۱۰ میلیون است و در لیست تا ۱۰٬۰۰۰ عدد اول نشان داده می‌شود.",
        en: "The prime check works below 10 to the power of 24, and factorization up to 10 to the power of 12. A range can end at 10 million, and the list shows the first 10,000 primes.",
    },
    guide: {
        steps: [
            {
                fa: "«تشخیص عدد اول» یا «لیست اعداد اول» را انتخاب کنید.",
                en: "Choose Check a Number or List Primes in a Range.",
            },
            {
                fa: "عدد یا آغاز و پایان بازه را بنویسید.",
                en: "Type the number, or the start and end of the range.",
            },
            { fa: "جواب را ببینید و کپی کنید.", en: "Read and copy the result." },
        ],
        faq: [
            {
                question: { fa: "عدد اول چیست؟", en: "What is a prime number?" },
                answer: {
                    fa: "عدد اول عددی بزرگ‌تر از ۱ است که فقط بر ۱ و خودش بخش‌پذیر است، مثل ۲، ۳، ۵ و ۷. عددی که مقسوم‌علیه دیگری هم دارد، مرکب است. عدد ۱ نه اول است و نه مرکب.",
                    en: "A prime number is a whole number above 1 that only 1 and itself divide evenly, such as 2, 3, 5, and 7. A number with any other divisor is composite. The number 1 is neither prime nor composite.",
                },
            },
            {
                question: {
                    fa: "بین ۱ تا ۱۰۰ چند عدد اول هست؟",
                    en: "How many prime numbers are there from 1 to 100?",
                },
                answer: {
                    fa: "۲۵ عدد: ۲، ۳، ۵، ۷، ۱۱، ۱۳، ۱۷، ۱۹، ۲۳، ۲۹، ۳۱، ۳۷، ۴۱، ۴۳، ۴۷، ۵۳، ۵۹، ۶۱، ۶۷، ۷۱، ۷۳، ۷۹، ۸۳، ۸۹ و ۹۷. بین ۱ تا ۱۰۰۰ هم ۱۶۸ عدد اول هست.",
                    en: "There are 25: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, and 97. From 1 to 1000 there are 168.",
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
