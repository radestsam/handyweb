import { useId } from "react";

export const FIELD_CLASS =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 text-base text-text outline-none focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

/** A labeled one-line text field. The direction follows the text. */
export function TextInput({
    label,
    value,
    onChange,
    max = 200,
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
                className={FIELD_CLASS}
                {...rest}
            />
        </label>
    );
}
