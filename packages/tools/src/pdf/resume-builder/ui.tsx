import { useEffect, useId, useRef, useState, type ReactNode } from "react";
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
import { pagesToPdf } from "../shared/canvas-pages";
import { FIELD_CLASS, TextInput } from "../shared/TextInput";
import { strings } from "./i18n";
import {
    emptyEducation,
    emptyExperience,
    MAX_DESCRIPTION,
    MAX_ENTRIES,
    MAX_SKILLS,
    MAX_SUMMARY,
    newResume,
    resumeName,
    resumeToHtml,
    validate,
    type Accent,
    type Education,
    type Experience,
    type Resume,
    type Template,
} from "./logic";
import { renderResume } from "./render";

function Area({
    label,
    value,
    onChange,
    max,
    rows = 3,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    max: number;
    rows?: number;
}) {
    const id = useId();
    return (
        <label htmlFor={id} className="flex flex-col gap-1.5 text-xs font-semibold text-muted">
            {label}
            <textarea
                id={id}
                dir="auto"
                rows={rows}
                maxLength={max}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className={`${FIELD_CLASS} py-2`}
            />
        </label>
    );
}

/** A list of entries with the controls to add and remove one. */
function EntryList<T>({
    title,
    list,
    make,
    set,
    render,
    prefix,
    labels,
    locale,
}: {
    title: string;
    list: T[];
    make: () => T;
    set: (next: T[]) => void;
    render: (item: T, update: (values: Partial<T>) => void) => ReactNode;
    prefix: string;
    labels: { add: string; remove: string };
    locale: ToolUiProps["locale"];
}) {
    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");
    return (
        <fieldset className="flex flex-col gap-3 rounded-2xl border border-border p-4">
            <legend className="px-1 text-sm font-semibold">{title}</legend>
            {list.map((item, index) => (
                <div
                    key={index}
                    className="flex flex-col gap-3 rounded-xl border border-border/70 p-3"
                    role="group"
                    aria-label={`${title} ${number.format(index + 1)}`}
                    data-tool-entry={prefix}
                >
                    {render(item, (values) =>
                        set(list.map((row, i) => (i === index ? { ...row, ...values } : row))),
                    )}
                    <Button
                        className="w-fit"
                        onClick={() =>
                            set(list.length === 1 ? [make()] : list.filter((_, i) => i !== index))
                        }
                        aria-label={`${labels.remove} ${title} ${number.format(index + 1)}`}
                    >
                        {labels.remove}
                    </Button>
                </div>
            ))}
            <Button
                className="w-fit"
                disabled={list.length >= MAX_ENTRIES}
                onClick={() => set([...list, make()])}
                data-tool-add={prefix}
            >
                {labels.add}
            </Button>
        </fieldset>
    );
}

export default function ResumeBuilder({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const urls = useRef(new ObjectUrls());
    const [resume, setResume] = useState<Resume>(() => newResume(locale === "fa" ? "fa" : "en"));
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState<{
        pdf: Blob;
        html: Blob;
        pdfName: string;
        htmlName: string;
        pages: number;
        preview: string;
    } | null>(null);
    const [error, setError] = useState<ToolError | null>(null);

    useEffect(() => {
        const store = urls.current;
        return () => store.revokeAll();
    }, []);

    const clear = () => {
        urls.current.revokeAll();
        setResult(null);
        setError(null);
    };
    const change = (next: Resume) => {
        setResume(next);
        clear();
    };
    const patch = (values: Partial<Resume>) => change({ ...resume, ...values });

    const apply = async () => {
        setBusy(true);
        clear();
        try {
            validate(resume);
            const pngs = await renderResume(resume);
            const pdf = await pagesToPdf(pngs);
            const preview = urls.current.create(
                new Blob([pngs[0] as BlobPart], { type: "image/png" }),
            );
            setResult({
                pdf: new Blob([pdf as Uint8Array<ArrayBuffer>], { type: "application/pdf" }),
                html: new Blob([resumeToHtml(resume)], { type: "text/html;charset=utf-8" }),
                pdfName: resumeName(resume, "pdf"),
                htmlName: resumeName(resume, "html"),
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

    return (
        <div className="flex flex-col gap-5">
            <Segmented<Template>
                legend={t("template")}
                value={resume.template}
                onChange={(template) => patch({ template })}
                options={[
                    { value: "fa", label: t("fa") },
                    { value: "en", label: t("en") },
                ]}
            />
            <Segmented<Accent>
                legend={t("accent")}
                value={resume.accent}
                onChange={(accent) => patch({ accent })}
                options={[
                    { value: "gray", label: t("gray") },
                    { value: "blue", label: t("blue") },
                    { value: "green", label: t("green") },
                ]}
            />

            <fieldset className="flex flex-col gap-3 rounded-2xl border border-border p-4">
                <legend className="px-1 text-sm font-semibold">{t("about")}</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                    <TextInput
                        label={t("name")}
                        value={resume.name}
                        onChange={(name) => patch({ name })}
                        data-tool-field="name"
                    />
                    <TextInput
                        label={t("title")}
                        value={resume.title}
                        onChange={(title) => patch({ title })}
                    />
                    <TextInput
                        label={t("email")}
                        value={resume.email}
                        onChange={(email) => patch({ email })}
                    />
                    <TextInput
                        label={t("phone")}
                        value={resume.phone}
                        onChange={(phone) => patch({ phone })}
                    />
                    <TextInput
                        label={t("location")}
                        value={resume.location}
                        onChange={(location) => patch({ location })}
                    />
                    <TextInput
                        label={t("website")}
                        value={resume.website}
                        onChange={(website) => patch({ website })}
                    />
                </div>
                <Area
                    label={t("summary")}
                    value={resume.summary}
                    max={MAX_SUMMARY}
                    onChange={(summary) => patch({ summary })}
                />
            </fieldset>

            <EntryList<Experience>
                title={t("experience")}
                list={resume.experience}
                make={emptyExperience}
                set={(experience) => patch({ experience })}
                prefix="experience"
                labels={{ add: t("addEntry"), remove: t("removeEntry") }}
                locale={locale}
                render={(item, update) => (
                    <>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <TextInput
                                label={t("role")}
                                value={item.role}
                                onChange={(role) => update({ role })}
                                data-tool-field="role"
                            />
                            <TextInput
                                label={t("company")}
                                value={item.company}
                                onChange={(company) => update({ company })}
                            />
                            <TextInput
                                label={t("start")}
                                value={item.start}
                                onChange={(start) => update({ start })}
                            />
                            <TextInput
                                label={t("end")}
                                value={item.end}
                                onChange={(end) => update({ end })}
                            />
                        </div>
                        <Area
                            label={t("description")}
                            value={item.description}
                            max={MAX_DESCRIPTION}
                            rows={4}
                            onChange={(description) => update({ description })}
                        />
                    </>
                )}
            />

            <EntryList<Education>
                title={t("education")}
                list={resume.education}
                make={emptyEducation}
                set={(education) => patch({ education })}
                prefix="education"
                labels={{ add: t("addEntry"), remove: t("removeEntry") }}
                locale={locale}
                render={(item, update) => (
                    <>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <TextInput
                                label={t("degree")}
                                value={item.degree}
                                onChange={(degree) => update({ degree })}
                            />
                            <TextInput
                                label={t("school")}
                                value={item.school}
                                onChange={(school) => update({ school })}
                            />
                            <TextInput
                                label={t("start")}
                                value={item.start}
                                onChange={(start) => update({ start })}
                            />
                            <TextInput
                                label={t("end")}
                                value={item.end}
                                onChange={(end) => update({ end })}
                            />
                        </div>
                        <TextInput
                            label={t("eduNote")}
                            value={item.note}
                            onChange={(note) => update({ note })}
                        />
                    </>
                )}
            />

            <Area
                label={t("skills")}
                value={resume.skills}
                max={MAX_SKILLS}
                onChange={(skills) => patch({ skills })}
            />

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
                            <Ltr className="block truncate font-semibold">{result.pdfName}</Ltr>
                            <span className="text-xs text-muted tabular-nums">
                                {number.format(result.pages)} {t("pages")} ·{" "}
                                {formatBytes(result.pdf.size, locale)}
                            </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Button
                                variant="primary"
                                onClick={() => downloadBlob(result.pdf, result.pdfName)}
                            >
                                {t("downloadPdf")}
                            </Button>
                            <Button onClick={() => downloadBlob(result.html, result.htmlName)}>
                                {t("downloadHtml")}
                            </Button>
                        </div>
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
