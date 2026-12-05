import { exposeWorker } from "@handyweb/core/worker";
import { csvToXlsx, readWorkbook, type ToXlsxInput, type Workbook, type XlsxOutput } from "./logic";

export type WorkerInput =
    { op: "to-xlsx"; input: ToXlsxInput } | { op: "from-xlsx"; bytes: Uint8Array };

export type WorkerOutput =
    { op: "to-xlsx"; output: XlsxOutput } | { op: "from-xlsx"; workbook: Workbook };

// A large file is converted here, so the page does not freeze.
exposeWorker<WorkerInput, WorkerOutput>(
    async (message) =>
        message.op === "to-xlsx"
            ? { op: "to-xlsx", output: await csvToXlsx(message.input) }
            : { op: "from-xlsx", workbook: await readWorkbook(message.bytes) },
    {
        transferResult: (value) => (value.op === "to-xlsx" ? [value.output.bytes.buffer] : []),
    },
);
