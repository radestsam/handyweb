/*
 * Counts how often words and phrases appear in a text. Persian text is
 * normalized first: Arabic yeh and kaf become the Persian letters, and
 * diacritics and tatweel are removed. A half-space (ZWNJ) stays inside a word.
 * The stop word lists are short and cover common function words only.
 */

export interface KeywordOptions {
    /** Words in each phrase: 1, 2, or 3. */
    size: 1 | 2 | 3;
    /** Skip phrases that start or end with a stop word. */
    skipStopWords: boolean;
    /** The most frequent phrases to return. */
    limit: number;
}

export interface Keyword {
    term: string;
    count: number;
    /** Share of all phrases of this size, in percent. */
    density: number;
}

export interface KeywordResult {
    /** Words in the whole text. */
    words: number;
    /** Different words in the text. */
    unique: number;
    keywords: Keyword[];
}

export const STOP_WORDS_FA: readonly string[] = [
    "و",
    "در",
    "به",
    "از",
    "که",
    "این",
    "را",
    "با",
    "است",
    "برای",
    "آن",
    "یک",
    "هم",
    "بر",
    "تا",
    "یا",
    "هر",
    "همه",
    "نیز",
    "شد",
    "شده",
    "می",
    "های",
    "ها",
    "خود",
    "اما",
    "اگر",
    "من",
    "تو",
    "او",
    "ما",
    "شما",
    "آنها",
    "بود",
    "باشد",
    "کرد",
    "کند",
    "دارد",
    "بین",
    "پس",
    "چه",
];

export const STOP_WORDS_EN: readonly string[] = [
    "the",
    "a",
    "an",
    "and",
    "or",
    "of",
    "to",
    "in",
    "is",
    "it",
    "for",
    "on",
    "with",
    "as",
    "that",
    "this",
    "are",
    "be",
    "at",
    "by",
    "from",
    "was",
    "were",
    "not",
    "but",
    "if",
    "so",
    "you",
    "we",
    "they",
    "i",
    "he",
    "she",
    "its",
    "your",
    "our",
    "can",
    "will",
    "has",
    "have",
];

const STOP = new Set([...STOP_WORDS_FA, ...STOP_WORDS_EN]);

/** Makes the Persian and Arabic spelling of a word one spelling. */
export function normalize(text: string): string {
    return text.replace(/ي|ى/g, "ی").replace(/ك/g, "ک").replace(/[ً-ٰٟـ]/g, "").toLocaleLowerCase();
}

export function tokenize(text: string): string[] {
    const found = normalize(text).match(/[\p{L}\p{N}‌]+(?:['’][\p{L}]+)?/gu) ?? [];
    return found.map((word) => word.replace(/^‌+|‌+$/g, "")).filter((word) => word !== "");
}

export function analyzeKeywords(text: string, options: KeywordOptions): KeywordResult {
    const tokens = tokenize(text);
    const counts = new Map<string, number>();
    let total = 0;
    for (let start = 0; start + options.size <= tokens.length; start += 1) {
        const phrase = tokens.slice(start, start + options.size);
        if (
            options.skipStopWords &&
            (STOP.has(phrase[0] as string) || STOP.has(phrase[phrase.length - 1] as string))
        )
            continue;
        total += 1;
        const term = phrase.join(" ");
        counts.set(term, (counts.get(term) ?? 0) + 1);
    }
    const keywords = [...counts.entries()]
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .slice(0, options.limit)
        .map(([term, count]) => ({
            term,
            count,
            density: Math.round((count / total) * 10000) / 100,
        }));
    return { words: tokens.length, unique: new Set(tokens).size, keywords };
}

/** The result as tab-separated lines, ready to paste into a spreadsheet. */
export function toTsv(keywords: readonly Keyword[]): string {
    return keywords.map((item) => `${item.term}\t${item.count}\t${item.density}%`).join("\n");
}
