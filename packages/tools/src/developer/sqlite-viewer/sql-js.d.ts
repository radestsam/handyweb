// The parts of sql.js that this tool uses. The package has no types of its own.
declare module "sql.js" {
    export interface Statement {
        step(): boolean;
        get(): unknown[];
        getColumnNames(): string[];
        free(): boolean;
    }

    export interface Database {
        exec(sql: string): Array<{ columns: string[]; values: unknown[][] }>;
        run(sql: string): Database;
        prepare(sql: string): Statement;
        /** The whole database as a file. The tests and the end-to-end test use it. */
        export(): Uint8Array;
        close(): void;
    }

    export interface SqlJsStatic {
        Database: new (data?: ArrayLike<number> | null) => Database;
    }

    export interface InitConfig {
        locateFile?: (file: string) => string;
    }

    export default function initSqlJs(config?: InitConfig): Promise<SqlJsStatic>;
}
