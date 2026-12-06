/*
 * ROT13 and ROT47 letter rotation. Both are their own inverse: the same step
 * encodes and decodes. They hide text from a quick look only. They are not
 * encryption.
 */

export type RotMode = "rot13" | "rot47";
export const ROT_MODES: readonly RotMode[] = ["rot13", "rot47"];

/** ROT13: moves each Latin letter A to Z 13 places. Other characters stay. */
export function rot13(text: string): string {
    return text.replace(/[A-Za-z]/g, (letter) => {
        const base = letter <= "Z" ? 65 : 97;
        return String.fromCharCode(((letter.charCodeAt(0) - base + 13) % 26) + base);
    });
}

/**
 * ROT47: moves each printable ASCII character from "!" (33) to "~" (126) 47
 * places. Spaces and all other characters, for example Persian letters, stay.
 */
export function rot47(text: string): string {
    return text.replace(/[!-~]/g, (char) =>
        String.fromCharCode(((char.charCodeAt(0) - 33 + 47) % 94) + 33),
    );
}

export function rotate(text: string, mode: RotMode): string {
    return mode === "rot13" ? rot13(text) : rot47(text);
}
