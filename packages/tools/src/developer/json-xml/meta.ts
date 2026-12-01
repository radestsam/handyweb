import type { ToolDefinition } from "@handyweb/core";

export const jsonXmlMeta: ToolDefinition = {
    id: "json-xml",
    slug: "json-xml",
    aliases: ["json-to-xml", "xml-to-json", "json-xml-converter"],
    category: "developer",
    alsoIn: [],
    related: ["xml-formatter", "json-formatter", "json-yaml"],
    tags: ["json", "xml", "convert"],
    title: { fa: "تبدیل JSON به XML", en: "JSON to XML Converter" },
    seoTitle: {
        fa: "تبدیل JSON به XML و XML به JSON آنلاین",
        en: "JSON to XML Converter (and XML to JSON)",
    },
    description: {
        fa: "JSON را به XML یا XML را به JSON تبدیل کنید. ویژگی‌ها با @ و عنصرهای تکراری به شکل آرایه می‌آیند تا تبدیل در هر دو سو قابل پیش‌بینی باشد.",
        en: "Convert JSON to XML or XML to JSON online. Attributes use @ and repeated elements become arrays, so the result is predictable both ways.",
    },
    keywords: {
        fa: ["تبدیل json به xml", "تبدیل xml به json", "مبدل json و xml"],
        en: ["json to xml", "xml to json", "json to xml converter", "convert xml to json online"],
    },
    presets: [
        {
            id: "xml-to-json",
            title: { fa: "تبدیل XML به JSON", en: "XML to JSON Converter" },
            keywords: { fa: ["xml به json"], en: ["xml to json"] },
            options: { direction: "xml-to-json" },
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
    limits: { maxInputBytes: 5_000_000 },
    limitations: {
        fa: "توضیح‌ها، دستورهای پردازش و فضای نام‌ها در JSON نمی‌مانند. یک عنصر تکی آرایه نمی‌شود، پس ساختار JSON به شمار عنصرها بستگی دارد. نام‌های نامعتبر XML با _ جایگزین می‌شوند.",
        en: "Comments, processing instructions, and namespaces do not survive in JSON. One element alone does not become an array, so the JSON shape depends on the number of elements. Invalid XML names get _ in place of the bad characters.",
    },
    guide: {
        steps: [
            { fa: "سو را برگزینید.", en: "Choose the direction." },
            { fa: "JSON یا XML را بچسبانید.", en: "Paste the JSON or the XML." },
            { fa: "خروجی را کپی کنید.", en: "Copy the output." },
        ],
        faq: [
            {
                question: { fa: "ویژگی‌های XML کجا می‌روند؟", en: "Where do XML attributes go?" },
                answer: {
                    fa: 'هر ویژگی کلیدی با پیشوند @ می‌شود: <book id="1"> به {"book": {"@id": "1"}}.',
                    en: 'Each attribute becomes a key with the @ prefix: <book id="1"> becomes {"book": {"@id": "1"}}.',
                },
            },
            {
                question: { fa: "XML من بارگذاری می‌شود؟", en: "Is my XML uploaded?" },
                answer: {
                    fa: "نه. XML با پارسر خود مرورگر خوانده می‌شود، که موجودیت‌های بیرونی را بارگیری نمی‌کند.",
                    en: "No. The XML is read with the browser's own parser, which does not load external entities.",
                },
            },
        ],
    },
    example: '{"user":{"@id":"7","name":"Sara","roles":["admin","editor"]}}',
};
