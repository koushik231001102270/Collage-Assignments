export type EntryType = "Expense" | "Income";
export type ExpenseCategory = "Food" | "Rent" | "Travel" | "Bills" | "Shopping" | "Health";
export type IncomeCategory = "Stipend" | "Freelance" | "Gift";
export type Category = ExpenseCategory | IncomeCategory;
export type CategoryFilter = Category | "All";

export interface Entry {
    id: number;
    title: string;
    amount: number;
    type: EntryType;
    category: Category;
    date: string;
}

export type EntryDraft = Omit<Entry, "id">;

export interface CategoryTotal {
    category: Category;
    amount: number;
}

export interface MonthTotal {
    month: string;
    income: number;
    expense: number;
}

export const entryTypes: EntryType[] = ["Expense", "Income"];
export const expenseCategories: ExpenseCategory[] = ["Food", "Rent", "Travel", "Bills", "Shopping", "Health"];
export const incomeCategories: IncomeCategory[] = ["Stipend", "Freelance", "Gift"];
export const categories: Category[] = [...expenseCategories, ...incomeCategories];

export const entries: Entry[] = [
    { id: 1, title: "Internship stipend", amount: 12000, type: "Income", category: "Stipend", date: "2026-07-01" },
    { id: 2, title: "PG rent — July", amount: 6500, type: "Expense", category: "Rent", date: "2026-07-03" },
    { id: 3, title: "Mess and groceries", amount: 3200, type: "Expense", category: "Food", date: "2026-07-15" },
    { id: 4, title: "Metro card recharge", amount: 500, type: "Expense", category: "Travel", date: "2026-07-20" },
    { id: 5, title: "Internship stipend", amount: 12000, type: "Income", category: "Stipend", date: "2026-08-01" },
    { id: 6, title: "PG rent — August", amount: 6500, type: "Expense", category: "Rent", date: "2026-08-03" },
    { id: 7, title: "Logo design for a café", amount: 4000, type: "Income", category: "Freelance", date: "2026-08-12" },
    { id: 8, title: "Rain jacket", amount: 1800, type: "Expense", category: "Shopping", date: "2026-08-18" },
    { id: 9, title: "Mess and groceries", amount: 3400, type: "Expense", category: "Food", date: "2026-08-22" },
    { id: 10, title: "Internship stipend", amount: 12000, type: "Income", category: "Stipend", date: "2026-09-01" },
    { id: 11, title: "PG rent — September", amount: 6500, type: "Expense", category: "Rent", date: "2026-09-03" },
    { id: 12, title: "Electricity and Wi-Fi", amount: 1200, type: "Expense", category: "Bills", date: "2026-09-10" },
    { id: 13, title: "Mess and groceries", amount: 3100, type: "Expense", category: "Food", date: "2026-09-14" },
    { id: 14, title: "Internship stipend", amount: 12000, type: "Income", category: "Stipend", date: "2026-10-01" },
    { id: 15, title: "PG rent — October", amount: 6500, type: "Expense", category: "Rent", date: "2026-10-03" },
    { id: 16, title: "Puja shopping", amount: 4200, type: "Expense", category: "Shopping", date: "2026-10-12" },
    { id: 17, title: "Train tickets home", amount: 1450, type: "Expense", category: "Travel", date: "2026-10-14" },
    { id: 18, title: "Puja gift from family", amount: 2000, type: "Income", category: "Gift", date: "2026-10-19" },
    { id: 19, title: "Internship stipend", amount: 12000, type: "Income", category: "Stipend", date: "2026-11-01" },
    { id: 20, title: "PG rent — November", amount: 6500, type: "Expense", category: "Rent", date: "2026-11-03" },
    { id: 21, title: "Website fixes for a client", amount: 3000, type: "Income", category: "Freelance", date: "2026-11-09" },
    { id: 22, title: "Mess and groceries", amount: 3600, type: "Expense", category: "Food", date: "2026-11-16" },
    { id: 23, title: "Dentist visit", amount: 900, type: "Expense", category: "Health", date: "2026-11-24" },
    { id: 24, title: "Internship stipend", amount: 12000, type: "Income", category: "Stipend", date: "2026-12-01" },
    { id: 25, title: "PG rent — December", amount: 6500, type: "Expense", category: "Rent", date: "2026-12-02" },
    { id: 26, title: "Weekly groceries", amount: 840, type: "Expense", category: "Food", date: "2026-12-03" },
    { id: 27, title: "Metro card recharge", amount: 500, type: "Expense", category: "Travel", date: "2026-12-05" },
    { id: 28, title: "Mobile and Wi-Fi bill", amount: 699, type: "Expense", category: "Bills", date: "2026-12-07" },
    { id: 29, title: "Lunch with friends", amount: 620, type: "Expense", category: "Food", date: "2026-12-09" },
    { id: 30, title: "Winter hoodie", amount: 1299, type: "Expense", category: "Shopping", date: "2026-12-11" },
    { id: 31, title: "Pharmacy", amount: 350, type: "Expense", category: "Health", date: "2026-12-12" },
    { id: 32, title: "Cab to college", amount: 280, type: "Expense", category: "Travel", date: "2026-12-14" },
    { id: 33, title: "Weekly groceries", amount: 760, type: "Expense", category: "Food", date: "2026-12-15" },
];

export function parseDate(value: string) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
}

export function toDateKey(date: Date) {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
}

export function today() {
    return toDateKey(new Date());
}

export function shiftMonth(month: string, delta: number) {
    const date = parseDate(`${month}-01`);
    date.setMonth(date.getMonth() + delta);
    return toDateKey(date).slice(0, 7);
}

export function latestMonth(list: Entry[]) {
    const latest = list.reduce((max, entry) => (entry.date > max ? entry.date : max), "");
    return (latest || today()).slice(0, 7);
}

export function formatMonth(month: string, options: Intl.DateTimeFormatOptions = { month: "long", year: "numeric" }) {
    return parseDate(`${month}-01`).toLocaleDateString("en-GB", options);
}

export function formatDay(value: string) {
    return parseDate(value).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function formatMoney(value: number) {
    const sign = value < 0 ? "−" : "";
    return sign + "₹" + Math.abs(value).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export function sumBy(list: Entry[], type: EntryType) {
    return list.filter((entry) => entry.type === type).reduce((sum, entry) => sum + entry.amount, 0);
}

export function categoryTotals(list: Entry[]): CategoryTotal[] {
    const totals = new Map<Category, number>();
    for (const entry of list) {
        if (entry.type === "Expense") totals.set(entry.category, (totals.get(entry.category) ?? 0) + entry.amount);
    }
    return [...totals].map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount);
}

export function monthlyTotals(list: Entry[], lastMonth: string, count: number): MonthTotal[] {
    return Array.from({ length: count }, (_, index) => {
        const month = shiftMonth(lastMonth, index - count + 1);
        const inMonth = list.filter((entry) => entry.date.startsWith(month));
        return { month, income: sumBy(inMonth, "Income"), expense: sumBy(inMonth, "Expense") };
    });
}

export function dailyTotals(list: Entry[], month: string) {
    const [year, monthNumber] = month.split("-").map(Number);
    const now = new Date();
    const expenses = list.filter((entry) => entry.type === "Expense" && entry.date.startsWith(month));
    const lastEntryDay = Math.max(0, ...expenses.map((entry) => parseDate(entry.date).getDate()));
    const length = month === toDateKey(now).slice(0, 7)
        ? Math.max(now.getDate(), lastEntryDay)
        : new Date(year, monthNumber, 0).getDate();
    const totals = new Array<number>(length).fill(0);
    for (const entry of expenses) totals[parseDate(entry.date).getDate() - 1] += entry.amount;
    return totals;
}

export function exportCSV(list: Entry[], filename: string) {
    const rows = [
        ["Date", "Title", "Type", "Category", "Amount"],
        ...list.map((entry) => [entry.date, entry.title, entry.type, entry.category, String(entry.amount)]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function load<T>(key: string, fallback: T): T {
    try {
        const raw = localStorage.getItem(key);
        return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
        return fallback;
    }
}

export function save(key: string, value: unknown) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // storage unavailable
    }
}