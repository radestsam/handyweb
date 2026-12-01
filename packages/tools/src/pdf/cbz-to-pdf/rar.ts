import { ToolFailure } from "@handyweb/core/runtime";
import {
    isPageName,
    MAX_IMAGE_BYTES,
    MAX_PAGES,
    MAX_TOTAL_BYTES,
    sortPages,
    type ComicPage,
} from "./logic";

const fail = (code: "invalid-input" | "too-large" | "unsupported", fa: string, en: string) =>
    new ToolFailure(code, { fa, en });

/**
 * Reads a CBR (a RAR file of pictures) with libarchive.js. The library runs
 * in a worker of this site, and its WebAssembly file comes from this site
 * too. The sizes are checked from the file list before any picture is
 * unpacked. A RAR file with a password is refused.
 */
export async function readRar(bytes: Uint8Array): Promise<ComicPage[]> {
    const { Archive } = await import("libarchive.js");
    Archive.init({
        getWorker: () =>
            new Worker(new URL("libarchive.js/dist/worker-bundle.js", import.meta.url), {
                type: "module",
            }),
    });
    let archive;
    try {
        archive = await Archive.open(new File([bytes as BlobPart], "comic.cbr"));
    } catch {
        throw fail(
            "invalid-input",
            "این فایل CBR (RAR) خوانده نشد. شاید آسیب دیده است.",
            "This CBR (RAR) file could not be read. It may be damaged.",
        );
    }
    try {
        if (await archive.hasEncryptedData())
            throw fail(
                "unsupported",
                "این فایل CBR با گذرواژه قفل شده است.",
                "This CBR file is locked with a password.",
            );
        const list = (await archive.getFilesArray()) as {
            file: { name: string; size: number; extract: () => Promise<File> };
            path: string;
        }[];
        const wanted = list
            .map((entry) => ({ name: `${entry.path}${entry.file.name}`, entry }))
            .filter((item) => isPageName(item.name));
        if (wanted.length > MAX_PAGES)
            throw fail(
                "too-large",
                `این CBR بیش از ${MAX_PAGES} برگه دارد.`,
                `This CBR has more than ${MAX_PAGES} pages.`,
            );
        let total = 0;
        for (const item of wanted) {
            if (item.entry.file.size > MAX_IMAGE_BYTES)
                throw fail(
                    "too-large",
                    "یکی از تصویرهای CBR از اندازهٔ مجاز (۵۰ مگابایت) بزرگ‌تر است.",
                    "One picture in the CBR is larger than the limit (50 MB).",
                );
            total += item.entry.file.size;
            if (total > MAX_TOTAL_BYTES)
                throw fail(
                    "too-large",
                    "تصویرهای این CBR روی هم از اندازهٔ مجاز (۴۰۰ مگابایت) بزرگ‌ترند.",
                    "The pictures in this CBR are larger than the limit (400 MB) together.",
                );
        }
        const pages: ComicPage[] = [];
        for (const item of sortPages(wanted)) {
            const file = await item.entry.file.extract();
            pages.push({ name: item.name, bytes: new Uint8Array(await file.arrayBuffer()) });
        }
        return pages;
    } finally {
        await archive.close().catch(() => undefined);
    }
}
