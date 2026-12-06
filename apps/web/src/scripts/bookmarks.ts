/*
 * Bookmarked tools. The list is an array of tool ids in `localStorage`, under
 * the one key `handyweb:bookmarks`, the newest first. It holds tool ids only,
 * never tool input or output. The home page reads the same key in
 * `bookmarks-home.js`.
 */
export const BOOKMARKS_KEY = "handyweb:bookmarks";

export function readBookmarks(): string[] {
    try {
        const value: unknown = JSON.parse(localStorage.getItem(BOOKMARKS_KEY) ?? "[]");
        return Array.isArray(value)
            ? value.filter((id): id is string => typeof id === "string")
            : [];
    } catch {
        return [];
    }
}

export function writeBookmarks(ids: string[]): void {
    try {
        if (ids.length === 0) localStorage.removeItem(BOOKMARKS_KEY);
        else localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(ids));
    } catch {
        // Storage is blocked. The button still shows the state of this visit.
    }
}
