import { ToolFailure, toToolError, type ToolError } from "@handyweb/core/runtime";
import type { Message, Reply, Request, Response } from "./worker";

/*
 * One open database in one worker. `stop` ends the worker at once, which
 * is the only way to stop a query that is running. The page keeps its own
 * copy of the file, so the next request opens a new worker and loads the file
 * again.
 */

/** An error from the worker is a ToolError already. Any other error becomes one. */
export function asToolError(value: unknown): ToolError {
    if (typeof value === "object" && value !== null && "code" in value && "message" in value)
        return value as ToolError;
    return toToolError(value);
}

type Pending = { resolve: (value: Response) => void; reject: (error: ToolError) => void };

export class Session {
    private worker: Worker | null = null;
    private bytes: Uint8Array | null = null;
    private next = 1;
    private readonly pending = new Map<number, Pending>();

    private start(): Worker {
        const worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
        worker.addEventListener("message", (event: MessageEvent<Reply>) => {
            const waiting = this.pending.get(event.data.id);
            if (!waiting) return;
            this.pending.delete(event.data.id);
            if (event.data.ok) waiting.resolve(event.data.value);
            else waiting.reject(event.data.error);
        });
        worker.addEventListener("error", () => this.fail("The worker stopped."));
        return worker;
    }

    private fail(detail: string): void {
        const error: ToolError = {
            code: "internal",
            message: {
                fa: "موتور SQLite متوقف شد. فایل را دوباره باز کنید.",
                en: "The SQLite engine stopped. Open the file again.",
            },
            detail,
        };
        for (const waiting of this.pending.values()) waiting.reject(error);
        this.pending.clear();
        this.worker?.terminate();
        this.worker = null;
    }

    private post(request: Request): Promise<Response> {
        this.worker ??= this.start();
        const id = this.next++;
        const message: Message = { id, request };
        return new Promise<Response>((resolve, reject) => {
            this.pending.set(id, { resolve, reject });
            this.worker?.postMessage(message);
        });
    }

    /** Opens a file. The worker gets a copy, and this object keeps the original. */
    async open(bytes: Uint8Array): Promise<Extract<Response, { type: "open" }>> {
        this.stop();
        this.bytes = bytes;
        return (await this.post({ type: "open", bytes: bytes.slice() })) as Extract<
            Response,
            { type: "open" }
        >;
    }

    async call<T extends Response["type"]>(
        request: Exclude<Request, { type: "open" }> & { type: T },
    ): Promise<Extract<Response, { type: T }>> {
        if (!this.bytes) throw new Error("No database is open.");
        if (!this.worker) await this.post({ type: "open", bytes: this.bytes.slice() });
        return (await this.post(request)) as Extract<Response, { type: T }>;
    }

    /** Ends the worker. A request that is waiting gets a "canceled" error. */
    stop(): void {
        const error = new ToolFailure("canceled", {
            fa: "کار به خواست شما ایستاد.",
            en: "The operation was canceled.",
        }).toToolError();
        for (const waiting of this.pending.values()) waiting.reject(error);
        this.pending.clear();
        this.worker?.terminate();
        this.worker = null;
    }

    close(): void {
        this.stop();
        this.bytes = null;
    }
}
