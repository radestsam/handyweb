import { exposeWorker } from "@handyweb/core/worker";
import { readTable, type ParseInput, type ParsedTable } from "./logic";

// A large CSV file is read here, so the page does not freeze.
exposeWorker<ParseInput, ParsedTable>((input) => readTable(input));
