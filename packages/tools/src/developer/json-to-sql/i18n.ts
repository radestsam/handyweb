import type { LocalizedText } from "@handyweb/core";
import type { Dialect } from "./logic";

export const strings = {
    dialect: { fa: "پایگاه داده", en: "Database" },
    table: { fa: "نام جدول", en: "Table name" },
    batch: { fa: "سطر در هر INSERT", en: "Rows per INSERT" },
    create: { fa: "نوشتن CREATE TABLE", en: "Write CREATE TABLE" },
    note: {
        fa: "نوع ستون‌ها از داده حدس زده می‌شود. شیء و آرایه‌های درونی به متن JSON تبدیل می‌شوند. پیش از اجرا CREATE TABLE را بخوانید.",
        en: "The column types are guessed from the data. Nested objects and arrays become JSON text. Read the CREATE TABLE before you run it.",
    },
} as const satisfies Record<string, LocalizedText>;

export const dialectLabels: Record<Dialect, string> = {
    postgresql: "PostgreSQL",
    mysql: "MySQL / MariaDB",
    sqlite: "SQLite",
    sqlserver: "SQL Server",
};
