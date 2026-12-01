import { ToolFailure } from "@handyweb/core/runtime";
import { parseToml, writeToml } from "./toml";

export type Direction = "toml-to-json" | "json-to-toml";

export function tomlToJson(text: string): string {
    return JSON.stringify(parseToml(text), null, 2);
}

export function jsonToToml(text: string): string {
    let data: unknown;
    try {
        data = JSON.parse(text);
    } catch (error) {
        throw new ToolFailure(
            "invalid-input",
            { fa: "ورودی JSON معتبر نیست.", en: "The input is not valid JSON." },
            error instanceof Error ? error.message : undefined,
        );
    }
    return writeToml(data);
}
