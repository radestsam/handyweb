import type { LocalizedText } from "@handyweb/core";
import type { FieldType } from "./logic";

export const strings = {
    fields: { fa: "فیلدها", en: "Fields" },
    fieldName: { fa: "نام فیلد", en: "Field name" },
    fieldType: { fa: "نوع فیلد", en: "Field type" },
    min: { fa: "کمینه", en: "Minimum" },
    max: { fa: "بیشینه", en: "Maximum" },
    remove: { fa: "حذف", en: "Remove" },
    addField: { fa: "افزودن فیلد", en: "Add field" },
    language: { fa: "زبان داده", en: "Data language" },
    persian: { fa: "فارسی", en: "Persian" },
    english: { fa: "انگلیسی", en: "English" },
    rows: { fa: "شمار سطرها", en: "Rows" },
    seed: { fa: "بذر (seed)", en: "Seed" },
    newData: { fa: "داده تازه", en: "New data" },
    format: { fa: "فرمت", en: "Format" },
    table: { fa: "نام جدول", en: "Table name" },
    note: {
        fa: "داده ساختگی است. یک بذر همیشه همین داده را می‌سازد. ایمیل‌ها در دامنه example.com هستند.",
        en: "The data is made up. One seed always makes the same data. Emails use the example.com domain.",
    },
} as const satisfies Record<string, LocalizedText>;

export const typeLabels: Record<FieldType, LocalizedText> = {
    id: { fa: "شناسه پیاپی (1، 2، 3)", en: "Sequence ID (1, 2, 3)" },
    uuid: { fa: "UUID", en: "UUID" },
    firstName: { fa: "نام", en: "First name" },
    lastName: { fa: "نام خانوادگی", en: "Last name" },
    fullName: { fa: "نام کامل", en: "Full name" },
    email: { fa: "ایمیل", en: "Email" },
    phone: { fa: "شماره تلفن", en: "Phone number" },
    city: { fa: "شهر", en: "City" },
    address: { fa: "نشانی", en: "Address" },
    company: { fa: "شرکت", en: "Company" },
    integer: { fa: "عدد درست", en: "Integer" },
    decimal: { fa: "عدد اعشاری", en: "Decimal" },
    boolean: { fa: "بولی (true و false)", en: "Boolean" },
    date: { fa: "تاریخ (میلادی)", en: "Date" },
    word: { fa: "واژه", en: "Word" },
    sentence: { fa: "جمله", en: "Sentence" },
};
