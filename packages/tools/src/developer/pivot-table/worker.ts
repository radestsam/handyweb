import { exposeWorker } from "@handyweb/core/worker";
import { pivot, readCsvTable, type PivotInput, type PivotTable } from "./logic";

// A large CSV is read and grouped here, so the page does not freeze.
exposeWorker<PivotInput, PivotTable>(({ text, spec }) => pivot(readCsvTable(text), spec));
