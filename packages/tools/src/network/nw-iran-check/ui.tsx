import type { ToolUiProps } from "@handyweb/core/ui";
import { NwBuilder } from "../nw-command-builder/NwBuilder";

export default function Ui(props: ToolUiProps) {
    return <NwBuilder {...props} presetOptions={{ region: "ir" }} lockedCheck="doctor" />;
}
