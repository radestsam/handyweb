import { PDFDocument } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";
import { fillForm, filledName, isWinAnsi, readForm } from "./logic";

async function makeForm(): Promise<Uint8Array> {
    const document = await PDFDocument.create();
    const page = document.addPage([400, 600]);
    const form = document.getForm();
    const name = form.createTextField("name");
    name.addToPage(page, { x: 20, y: 540, width: 200, height: 24 });
    const city = form.createTextField("city");
    city.setMaxLength(5);
    city.addToPage(page, { x: 20, y: 500, width: 200, height: 24 });
    const agree = form.createCheckBox("agree");
    agree.addToPage(page, { x: 20, y: 460, width: 16, height: 16 });
    const color = form.createDropdown("color");
    color.addOptions(["red", "green"]);
    color.addToPage(page, { x: 20, y: 420, width: 100, height: 24 });
    const size = form.createRadioGroup("size");
    size.addOptionToPage("small", page, { x: 20, y: 380, width: 16, height: 16 });
    size.addOptionToPage("large", page, { x: 60, y: 380, width: 16, height: 16 });
    const tags = form.createOptionList("tags");
    tags.addOptions(["a", "b", "c"]);
    tags.addToPage(page, { x: 20, y: 300, width: 100, height: 60 });
    const locked = form.createTextField("locked");
    locked.setText("fixed");
    locked.enableReadOnly();
    locked.addToPage(page, { x: 20, y: 260, width: 100, height: 24 });
    form.createButton("send").addToPage("Send", page, { x: 20, y: 220, width: 60, height: 24 });
    return document.save();
}

describe("pdf form filler", () => {
    it("reads every kind of field", async () => {
        const info = await readForm(await makeForm());
        expect(info.pages).toBe(1);
        expect(info.skipped).toBe(1);
        expect(info.truncated).toBe(false);
        const byName = Object.fromEntries(info.fields.map((field) => [field.name, field]));
        expect(byName.name).toMatchObject({ kind: "text", value: "", readOnly: false });
        expect(byName.city).toMatchObject({ kind: "text", maxLength: 5 });
        expect(byName.agree).toMatchObject({ kind: "checkbox", checked: false });
        expect(byName.color).toMatchObject({
            kind: "choice",
            type: "dropdown",
            options: ["red", "green"],
        });
        expect(byName.size).toMatchObject({
            kind: "choice",
            type: "radio",
            options: ["small", "large"],
        });
        expect(byName.tags).toMatchObject({ kind: "list", options: ["a", "b", "c"], values: [] });
        expect(byName.locked).toMatchObject({ kind: "text", value: "fixed", readOnly: true });
    });

    it("fills the fields and reads the values back", async () => {
        const output = await fillForm(
            await makeForm(),
            {
                name: "Jane Roe",
                agree: true,
                color: "green",
                size: "large",
                tags: ["a", "c"],
                locked: "changed",
            },
            false,
        );
        const info = await readForm(output);
        const byName = Object.fromEntries(info.fields.map((field) => [field.name, field]));
        expect(byName.name).toMatchObject({ value: "Jane Roe" });
        expect(byName.agree).toMatchObject({ checked: true });
        expect(byName.color).toMatchObject({ value: "green" });
        expect(byName.size).toMatchObject({ value: "large" });
        expect(byName.tags).toMatchObject({ values: ["a", "c"] });
        // A read-only field keeps its value.
        expect(byName.locked).toMatchObject({ value: "fixed" });
    });

    it("clears a field with an empty value", async () => {
        const first = await fillForm(await makeForm(), { name: "A", agree: true }, false);
        const second = await fillForm(first, { name: "", agree: false }, false);
        const info = await readForm(second);
        expect(info.fields.find((field) => field.name === "name")).toMatchObject({ value: "" });
        expect(info.fields.find((field) => field.name === "agree")).toMatchObject({
            checked: false,
        });
    });

    it("keeps Persian text as the value of the field", async () => {
        const output = await fillForm(await makeForm(), { name: "سارا رضایی" }, false);
        const info = await readForm(output);
        expect(info.fields.find((field) => field.name === "name")).toMatchObject({
            value: "سارا رضایی",
        });
    });

    it("refuses Persian text in a flattened file", async () => {
        await expect(fillForm(await makeForm(), { name: "سارا" }, true)).rejects.toThrow();
    });

    it("flattens the form", async () => {
        const output = await fillForm(await makeForm(), { name: "Jane" }, true);
        const info = await readForm(output);
        expect(info.fields).toEqual([]);
    });

    it("rejects a text that is too long and a choice that is not in the list", async () => {
        await expect(fillForm(await makeForm(), { city: "Tehran" }, false)).rejects.toThrow();
        await expect(fillForm(await makeForm(), { color: "blue" }, false)).rejects.toThrow();
        await expect(fillForm(await makeForm(), { tags: ["z"] }, false)).rejects.toThrow();
    });

    it("handles a PDF without a form", async () => {
        const document = await PDFDocument.create();
        document.addPage();
        const info = await readForm(await document.save());
        expect(info.fields).toEqual([]);
    });

    it("knows which text the standard font can draw", () => {
        expect(isWinAnsi("Jane Roe, café")).toBe(true);
        expect(isWinAnsi("سارا")).toBe(false);
        expect(isWinAnsi("€")).toBe(false);
    });

    it("names the output file", () => {
        expect(filledName("form.PDF")).toBe("form-filled.pdf");
    });
});
