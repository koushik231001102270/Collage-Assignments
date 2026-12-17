import { SECTIONS, SEMESTERS } from "./attendance";
import type { Student, StudentDraft, Subject, SubjectDraft } from "./types";

export type Errors<T> = Partial<Record<keyof T, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLL_NO = /^[A-Z0-9-]{3,15}$/;
const SUBJECT_CODE = /^[A-Z0-9-]{2,10}$/;

export function firstError(errors: Record<string, string | undefined>) {
    return Object.values(errors).find((message) => message !== undefined);
}

export function normalizeStudent(draft: StudentDraft): StudentDraft {
    return {
        ...draft,
        rollNo: draft.rollNo.trim().toUpperCase(),
        name: draft.name.trim().replace(/\s+/g, " "),
        email: draft.email.trim().toLowerCase(),
    };
}

export function validateStudent(draft: StudentDraft, students: Student[], editingId?: string): Errors<StudentDraft> {
    const errors: Errors<StudentDraft> = {};
    const others = students.filter((student) => student.id !== editingId);
    if (!ROLL_NO.test(draft.rollNo)) errors.rollNo = "Use 3 to 15 letters, digits or dashes, like CSE23001.";
    else if (others.some((student) => student.rollNo === draft.rollNo)) errors.rollNo = `${draft.rollNo} already belongs to another student.`;
    if (draft.name.length < 2) errors.name = "Enter the student's full name.";
    if (!EMAIL.test(draft.email)) errors.email = "Enter a valid email address.";
    else if (others.some((student) => student.email === draft.email)) errors.email = "Another student already uses this email.";
    if (!draft.department) errors.department = "Choose a department.";
    if (!SEMESTERS.includes(draft.semester)) errors.semester = "Choose a semester from 1 to 8.";
    if (!SECTIONS.includes(draft.section)) errors.section = "Choose a section.";
    return errors;
}

export function normalizeSubject(draft: SubjectDraft): SubjectDraft {
    return { ...draft, code: draft.code.trim().toUpperCase(), name: draft.name.trim().replace(/\s+/g, " ") };
}

export function validateSubject(draft: SubjectDraft, subjects: Subject[]): Errors<SubjectDraft> {
    const errors: Errors<SubjectDraft> = {};
    if (!SUBJECT_CODE.test(draft.code)) errors.code = "Use 2 to 10 letters or digits, like CS501.";
    else if (subjects.some((subject) => subject.code === draft.code)) errors.code = `${draft.code} already exists.`;
    if (draft.name.length < 3) errors.name = "Enter the subject name.";
    if (!draft.department) errors.department = "Choose a department.";
    if (!SEMESTERS.includes(draft.semester)) errors.semester = "Choose a semester from 1 to 8.";
    return errors;
}