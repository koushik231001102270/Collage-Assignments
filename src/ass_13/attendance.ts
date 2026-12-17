import type {
    Counts, Entry, GroupBy, Register, ReportFilters, ReportRow, Selection, Status, Student, Subject,
} from "./types";

export const STATUSES: readonly Status[] = ["P", "L", "A", "PL", "E"];

export const statusLabels: Record<Status, string> = {
    P: "Present",
    L: "Late",
    A: "Absent",
    PL: "Internship placed",
    E: "Official engagement",
};

// Late, internship placed and official engagement all count as attended.
export const ATTENDED: readonly Status[] = ["P", "L", "PL", "E"];

export const DEPARTMENTS = ["CSE", "ECE", "EE", "ME"];
export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];
export const SECTIONS = ["A", "B", "C"];
export const DEFAULT_THRESHOLD = 45;

type Lookup<T> = Record<string, T | undefined>;
type ClassRef = Pick<Selection, "date" | "subjectId" | "section">;

export interface Lookups {
    students: Lookup<Student>;
    subjects: Lookup<Subject>;
}

// ---------- counting ----------

export function emptyCounts(): Counts {
    return { P: 0, L: 0, A: 0, PL: 0, E: 0 };
}

export function countStatuses(statuses: Iterable<Status | undefined>): Counts {
    const counts = emptyCounts();
    for (const status of statuses) if (status) counts[status] += 1;
    return counts;
}

export function totalOf(counts: Counts) {
    return STATUSES.reduce((sum, status) => sum + counts[status], 0);
}

export function attendedOf(counts: Counts) {
    return ATTENDED.reduce((sum, status) => sum + counts[status], 0);
}

export function percentOf(counts: Counts): number | null {
    const total = totalOf(counts);
    return total === 0 ? null : Math.round((attendedOf(counts) / total) * 1000) / 10;
}

export function isBelow(percent: number | null, threshold: number) {
    return percent !== null && percent < threshold;
}

export function formatPercent(value: number | null) {
    if (value === null) return "—";
    return `${Number.isInteger(value) ? value : value.toFixed(1)}%`;
}

// ---------- classes and registers ----------

export function classKey({ date, subjectId, section }: ClassRef) {
    return `${date}|${subjectId}|${section}`;
}

export function findRegister(registers: Register[], ref: ClassRef) {
    return registers.find((register) =>
        register.date === ref.date && register.subjectId === ref.subjectId && register.section === ref.section);
}

// Students in the draft who already have a mark for the same subject and date in another register.
export function findConflicts(registers: Register[], draft: Pick<Register, "date" | "subjectId" | "marks">, ownId?: string) {
    const conflicts = new Set<string>();
    for (const register of registers) {
        if (register.id === ownId || register.date !== draft.date || register.subjectId !== draft.subjectId) continue;
        for (const studentId of Object.keys(draft.marks)) {
            if (studentId in register.marks) conflicts.add(studentId);
        }
    }
    return [...conflicts];
}

// ---------- dates and text ----------

function pad(value: number) {
    return String(value).padStart(2, "0");
}

export function todayKey(date = new Date()) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function parseDate(key: string) {
    const [year, month, day] = key.split("-").map(Number);
    return new Date(year, month - 1, day || 1);
}

export function formatDate(key: string) {
    return parseDate(key).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function formatMonth(key: string) {
    return parseDate(key).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

export function formatDateTime(iso: string) {
    return new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function initials(name: string) {
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join("") || "?";
}

// ---------- reports ----------

export function flattenRegisters(registers: Register[], students: Lookup<Student>): Entry[] {
    const entries: Entry[] = [];
    for (const register of registers) {
        for (const [studentId, status] of Object.entries(register.marks)) {
            if (!students[studentId]) continue;
            entries.push({
                registerId: register.id,
                date: register.date,
                subjectId: register.subjectId,
                semester: register.semester,
                section: register.section,
                studentId,
                status,
            });
        }
    }
    return entries;
}

export function filterEntries(entries: Entry[], filters: ReportFilters) {
    return entries.filter((entry) =>
        (filters.semester === 0 || entry.semester === filters.semester)
        && (filters.subjectId === "all" || entry.subjectId === filters.subjectId)
        && (filters.studentId === "all" || entry.studentId === filters.studentId)
        && (!filters.from || entry.date >= filters.from)
        && (!filters.to || entry.date <= filters.to));
}

function groupKey(entry: Entry, groupBy: GroupBy) {
    if (groupBy === "student") return entry.studentId;
    if (groupBy === "subject") return entry.subjectId;
    if (groupBy === "day") return entry.date;
    return entry.date.slice(0, 7);
}

function describeGroup(key: string, groupBy: GroupBy, { students, subjects }: Lookups) {
    if (groupBy === "student") {
        const student = students[key];
        return { label: student?.name ?? "Removed student", detail: student?.rollNo ?? key, order: student?.rollNo ?? key };
    }
    if (groupBy === "subject") {
        const subject = subjects[key];
        return {
            label: subject ? `${subject.code} · ${subject.name}` : "Removed subject",
            detail: subject ? `${subject.department} · Semester ${subject.semester}` : "",
            order: subject?.code ?? key,
        };
    }
    if (groupBy === "day") {
        return { label: formatDate(key), detail: parseDate(key).toLocaleDateString("en-GB", { weekday: "long" }), order: key };
    }
    return { label: formatMonth(key), detail: "", order: key };
}

export function groupEntries(entries: Entry[], groupBy: GroupBy, lookups: Lookups): ReportRow[] {
    const groups = new Map<string, { counts: Counts; registers: Set<string> }>();
    for (const entry of entries) {
        const key = groupKey(entry, groupBy);
        const group = groups.get(key) ?? { counts: emptyCounts(), registers: new Set<string>() };
        group.counts[entry.status] += 1;
        group.registers.add(entry.registerId);
        groups.set(key, group);
    }
    return [...groups]
        .map(([key, { counts, registers }]) => {
            const { order, ...text } = describeGroup(key, groupBy, lookups);
            const row: ReportRow = {
                key,
                ...text,
                classes: registers.size,
                counts,
                total: totalOf(counts),
                attended: attendedOf(counts),
                percent: percentOf(counts) ?? 0,
            };
            return { order, row };
        })
        .sort((a, b) => a.order.localeCompare(b.order))
        .map(({ row }) => row);
}

export function summarize(entries: Entry[]) {
    const counts = countStatuses(entries.map((entry) => entry.status));
    return {
        counts,
        percent: percentOf(counts),
        classes: new Set(entries.map((entry) => entry.registerId)).size,
        students: new Set(entries.map((entry) => entry.studentId)).size,
    };
}

// ---------- CSV ----------

const csvTitles: Record<GroupBy, string> = { student: "Student", subject: "Subject", day: "Date", month: "Month" };

function csvCell(value: string | number) {
    const text = String(value);
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function rowsToCSV(rows: ReportRow[], groupBy: GroupBy, threshold: number) {
    const header = [
        csvTitles[groupBy], "Details", "Classes", ...STATUSES.map((status) => statusLabels[status]),
        "Total marks", "Attended", "Attendance %", `Below ${threshold}%`,
    ];
    const lines = rows.map((row) => [
        row.label, row.detail, row.classes, ...STATUSES.map((status) => row.counts[status]),
        row.total, row.attended, row.percent, isBelow(row.percent, threshold) ? "Yes" : "No",
    ]);
    return [header, ...lines].map((line) => line.map(csvCell).join(",")).join("\n");
}

export function downloadCSV(filename: string, csv: string) {
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}