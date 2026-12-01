import { useEffect, useId, useRef, useState } from "react";
import { downloadBlob, formatBytes, ObjectUrls } from "@handyweb/core/files";
import { toToolError, type ToolError } from "@handyweb/core/runtime";
import {
    Button,
    ErrorMessage,
    Ltr,
    Segmented,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { strings } from "./i18n";
import {
    emptyItem,
    invoiceName,
    MAX_DESCRIPTION,
    MAX_FIELD,
    MAX_ITEMS,
    MAX_NOTES,
    newInvoice,
    pagesToPdf,
    PRESETS,
    todayText,
    type Invoice,
    type Jurisdiction,
    type Party,
} from "./logic";
import { renderInvoice } from "./render";

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 text-base text-text outline-none focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

function Input({
    label,
    value,
    onChange,
    max = MAX_FIELD,
    inputMode,
    ...rest
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    max?: number;
    inputMode?: "decimal" | "text";
    "data-tool-field"?: string;
}) {
    const id = useId();
    return (
        <label
            htmlFor={id}
            className="flex min-w-0 flex-col gap-1.5 text-xs font-semibold text-muted"
        >
            {label}
            <input
                id={id}
                type="text"
                dir="auto"
                autoComplete="off"
                maxLength={max}
                inputMode={inputMode}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className={FIELD}
                {...rest}
            />
        </label>
    );
}

export default function InvoiceGenerator({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const urls = useRef(new ObjectUrls());
    const [invoice, setInvoice] = useState<Invoice>(() =>
        newInvoice(locale === "fa" ? "iran" : "other"),
    );
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState<{
        blob: Blob;
        name: string;
        pages: number;
        preview: string;
    } | null>(null);
    const [error, setError] = useState<ToolError | null>(null);
    const notes = useId();

    useEffect(() => {
        const store = urls.current;
        return () => store.revokeAll();
    }, []);

    const clear = () => {
        urls.current.revokeAll();
        setResult(null);
        setError(null);
    };
    const change = (next: Invoice) => {
        setInvoice(next);
        clear();
    };
    const setJurisdiction = (jurisdiction: Jurisdiction) => {
        const preset = PRESETS[jurisdiction];
        change({
            ...invoice,
            jurisdiction,
            currency: preset.currency,
            taxPercent: preset.taxPercent,
            date: todayText(jurisdiction),
        });
    };
    const party = (key: "seller" | "buyer", patch: Partial<Party>) =>
        change({ ...invoice, [key]: { ...invoice[key], ...patch } });

    const apply = async () => {
        setBusy(true);
        clear();
        try {
            const pngs = await renderInvoice(invoice);
            const bytes = await pagesToPdf(pngs);
            const preview = urls.current.create(
                new Blob([pngs[0] as BlobPart], { type: "image/png" }),
            );
            setResult({
                blob: new Blob([bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" }),
                name: invoiceName(invoice),
                pages: pngs.length,
                preview,
            });
        } catch (caught) {
            setError(toToolError(caught));
        } finally {
            setBusy(false);
        }
    };

    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");
    const partyFields = (key: "seller" | "buyer", title: string) => (
        <fieldset className="flex flex-col gap-3 rounded-2xl border border-border p-4">
            <legend className="px-1 text-sm font-semibold">{title}</legend>
            <Input
                label={t("name")}
                value={invoice[key].name}
                onChange={(name) => party(key, { name })}
                data-tool-field={`${key}-name`}
            />
            <Input
                label={t("address")}
                value={invoice[key].address}
                onChange={(address) => party(key, { address })}
            />
            <div className="grid gap-3 sm:grid-cols-2">
                <Input
                    label={t("phone")}
                    value={invoice[key].phone}
                    onChange={(phone) => party(key, { phone })}
                />
                <Input
                    label={t("taxId")}
                    value={invoice[key].taxId}
                    onChange={(taxId) => party(key, { taxId })}
                />
            </div>
        </fieldset>
    );

    return (
        <div className="flex flex-col gap-5">
            <Segmented<Jurisdiction>
                legend={t("jurisdiction")}
                value={invoice.jurisdiction}
                onChange={setJurisdiction}
                options={[
                    { value: "iran", label: t("iran") },
                    { value: "other", label: t("other") },
                ]}
            />
            <p className="text-xs text-muted" data-tool-jurisdiction-note="">
                {invoice.jurisdiction === "iran"
                    ? t("jurisdictionNoteIran")
                    : t("jurisdictionNoteOther")}
            </p>

            <fieldset className="grid gap-3 rounded-2xl border border-border p-4 sm:grid-cols-3">
                <legend className="px-1 text-sm font-semibold">{t("details")}</legend>
                <Input
                    label={t("number")}
                    value={invoice.number}
                    onChange={(value) => change({ ...invoice, number: value })}
                    data-tool-field="number"
                />
                <Input
                    label={t("date")}
                    value={invoice.date}
                    onChange={(value) => change({ ...invoice, date: value })}
                />
                <Input
                    label={t("dueDate")}
                    value={invoice.dueDate}
                    onChange={(value) => change({ ...invoice, dueDate: value })}
                />
            </fieldset>

            <div className="grid gap-5 md:grid-cols-2">
                {partyFields("seller", t("seller"))}
                {partyFields("buyer", t("buyer"))}
            </div>

            <fieldset className="flex flex-col gap-3 rounded-2xl border border-border p-4">
                <legend className="px-1 text-sm font-semibold">{t("items")}</legend>
                {invoice.items.map((item, index) => (
                    <div
                        key={index}
                        className="grid gap-3 rounded-xl border border-border/70 p-3 sm:grid-cols-[1fr_6rem_9rem_auto] sm:items-end"
                        role="group"
                        aria-label={`${t("row")} ${number.format(index + 1)}`}
                    >
                        <Input
                            label={t("description")}
                            value={item.description}
                            max={MAX_DESCRIPTION}
                            onChange={(description) =>
                                change({
                                    ...invoice,
                                    items: invoice.items.map((row, i) =>
                                        i === index ? { ...row, description } : row,
                                    ),
                                })
                            }
                            data-tool-field={`item-${index}-description`}
                        />
                        <Input
                            label={t("quantity")}
                            value={item.quantity}
                            inputMode="decimal"
                            onChange={(quantity) =>
                                change({
                                    ...invoice,
                                    items: invoice.items.map((row, i) =>
                                        i === index ? { ...row, quantity } : row,
                                    ),
                                })
                            }
                            data-tool-field={`item-${index}-quantity`}
                        />
                        <Input
                            label={t("price")}
                            value={item.price}
                            inputMode="decimal"
                            onChange={(price) =>
                                change({
                                    ...invoice,
                                    items: invoice.items.map((row, i) =>
                                        i === index ? { ...row, price } : row,
                                    ),
                                })
                            }
                            data-tool-field={`item-${index}-price`}
                        />
                        <Button
                            onClick={() =>
                                change({
                                    ...invoice,
                                    items:
                                        invoice.items.length === 1
                                            ? [emptyItem()]
                                            : invoice.items.filter((_, i) => i !== index),
                                })
                            }
                            aria-label={`${t("removeItem")} ${number.format(index + 1)}`}
                        >
                            {t("removeItem")}
                        </Button>
                    </div>
                ))}
                <Button
                    className="w-fit"
                    disabled={invoice.items.length >= MAX_ITEMS}
                    onClick={() => change({ ...invoice, items: [...invoice.items, emptyItem()] })}
                    data-tool-add-item=""
                >
                    {t("addItem")}
                </Button>
            </fieldset>

            <fieldset className="grid gap-3 rounded-2xl border border-border p-4 sm:grid-cols-3">
                <legend className="px-1 text-sm font-semibold">{t("totals")}</legend>
                <Input
                    label={t("discount")}
                    value={invoice.discount}
                    inputMode="decimal"
                    onChange={(value) => change({ ...invoice, discount: value })}
                />
                <Input
                    label={t("taxPercent")}
                    value={invoice.taxPercent}
                    inputMode="decimal"
                    onChange={(value) => change({ ...invoice, taxPercent: value })}
                    data-tool-field="tax"
                />
                <Input
                    label={t("currency")}
                    value={invoice.currency}
                    max={20}
                    onChange={(value) => change({ ...invoice, currency: value })}
                />
            </fieldset>

            <label
                htmlFor={notes}
                className="flex flex-col gap-1.5 text-xs font-semibold text-muted"
            >
                {t("notes")}
                <textarea
                    id={notes}
                    dir="auto"
                    rows={3}
                    maxLength={MAX_NOTES}
                    value={invoice.notes}
                    onChange={(event) => change({ ...invoice, notes: event.target.value })}
                    className={`${FIELD} py-2`}
                />
            </label>

            <Button
                variant="primary"
                className="w-fit"
                onClick={() => void apply()}
                disabled={busy}
                data-tool-run=""
            >
                {busy ? UI_STRINGS.working[locale] : t("apply")}
            </Button>
            {error && <ErrorMessage error={error} locale={locale} />}

            {result && (
                <section
                    className="flex flex-col gap-4 rounded-2xl border border-border bg-bg p-4 text-sm"
                    aria-label={t("result")}
                >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0">
                            <Ltr className="block truncate font-semibold">{result.name}</Ltr>
                            <span className="text-xs text-muted tabular-nums">
                                {number.format(result.pages)} {t("pages")} ·{" "}
                                {formatBytes(result.blob.size, locale)}
                            </span>
                        </div>
                        <Button
                            variant="primary"
                            onClick={() => downloadBlob(result.blob, result.name)}
                        >
                            {t("download")}
                        </Button>
                    </div>
                    <img
                        src={result.preview}
                        alt={t("preview")}
                        className="max-h-[32rem] w-auto max-w-full self-center rounded-lg border border-border bg-white"
                    />
                </section>
            )}
            <p className="text-xs text-muted">{t("note")}</p>
            <input
                type="hidden"
                value={result ? String(result.pages) : ""}
                readOnly
                data-tool-output=""
            />
        </div>
    );
}
