import type { LocalizedText } from "@handyweb/core";
import type { Dialect } from "./logic";

export const strings = {
    dialect: { fa: "پایگاه داده", en: "Database" },
    table: { fa: "نام جدول", en: "Table name" },
    batch: { fa: "سطر در هر INSERT", en: "Rows per INSERT" },
    create: { fa: "نوشتن CREATE TABLE", en: "Write CREATE TABLE" },
    emptyAsNull: { fa: "خانه خالی به NULL", en: "Empty cells as NULL" },
    note: {
        fa: "نوع ستون‌ها از داده حدس زده می‌شود. پیش از اجرا CREATE TABLE را بخوانید. کدهایی مانند 007 متن می‌مانند.",
        en: "The column types are guessed from the data. Read the CREATE TABLE before you run it. Codes such as 007 stay text.",
    },
} as const satisfies Record<string, LocalizedText>;

export const dialectLabels: Record<Dialect, string> = {
    postgresql: "PostgreSQL",
    mysql: "MySQL / MariaDB",
    sqlite: "SQLite",
    sqlserver: "SQL Server",
};
