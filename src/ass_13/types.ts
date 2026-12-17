export type Status = "P" | "L" | "A" | "PL" | "E";
export type Marks = Record<string, Status>;
export type Counts = Record<Status, number>;
export type RequestStatus = "idle" | "loading" | "succeeded" | "failed";
export type GroupBy = "student" | "subject" | "day" | "month";

export interface Student {
    id: string;
    rollNo: string;
    name: string;
    department: string;
    semester: number;
    section: string;
    email: string;
}

export type StudentDraft = Omit<Student, "id">;

export interface Subject {
    id: string;
    code: string;
    name: string;
    department: string;
    semester: number;
}

export type SubjectDraft = Omit<Subject, "id">;

// One saved class: every student's mark for one subject, date and section.
export interface Register {
    id: string;
    date: string;
    subjectId: string;
    semester: number;
    section: string;
    marks: Marks;
    updatedAt: string;
}

export type RegisterDraft = Omit<Register, "id">;

export interface Selection {
    date: string;
    semester: number;
    subjectId: string;
    section: string;
}

export interface Entry {
    registerId: string;
    date: string;
    subjectId: string;
    semester: number;
    section: string;
    studentId: string;
    status: Status;
}

export interface ReportFilters {
    semester: number;
    subjectId: string;
    studentId: string;
    from: string;
    to: string;
}

export interface ReportRow {
    key: string;
    label: string;
    detail: string;
    classes: number;
    counts: Counts;
    total: number;
    attended: number;
    percent: number;
}