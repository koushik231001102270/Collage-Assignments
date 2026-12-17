import { vi } from "vitest";
import type { Register, RegisterDraft, Student, StudentDraft, Subject, SubjectDraft } from "../types";

export const students: Student[] = [
    { id: "s1", rollNo: "CSE23001", name: "Aarav Sharma", department: "CSE", semester: 5, section: "A", email: "aarav@example.edu" },
    { id: "s2", rollNo: "CSE23002", name: "Ananya Iyer", department: "CSE", semester: 5, section: "A", email: "ananya@example.edu" },
    { id: "s3", rollNo: "CSE23041", name: "Arjun Rao", department: "CSE", semester: 5, section: "B", email: "arjun@example.edu" },
    { id: "s4", rollNo: "ECE23001", name: "Nikhil Verma", department: "ECE", semester: 5, section: "A", email: "nikhil@example.edu" },
];

export const subjects: Subject[] = [
    { id: "cs501", code: "CS501", name: "Compiler Design", department: "CSE", semester: 5 },
    { id: "cs502", code: "CS502", name: "Computer Networks", department: "CSE", semester: 5 },
];

export const registers: Register[] = [
    { id: "r1", date: "2026-11-09", subjectId: "cs501", semester: 5, section: "A", marks: { s1: "P", s2: "A" }, updatedAt: "2026-11-09T04:30:00.000Z" },
    { id: "r2", date: "2026-12-07", subjectId: "cs501", semester: 5, section: "A", marks: { s1: "L", s2: "PL" }, updatedAt: "2026-12-07T04:30:00.000Z" },
    { id: "r3", date: "2026-12-08", subjectId: "cs502", semester: 5, section: "A", marks: { s1: "A", s2: "A" }, updatedAt: "2026-12-08T04:30:00.000Z" },
    { id: "r4", date: "2026-12-07", subjectId: "cs501", semester: 5, section: "B", marks: { s3: "A" }, updatedAt: "2026-12-07T06:30:00.000Z" },
];

let counter = 0;

export function createFakeApi() {
    return {
        getStudents: vi.fn(() => Promise.resolve(structuredClone(students))),
        createStudent: vi.fn((draft: StudentDraft) => Promise.resolve({ ...draft, id: `student-${++counter}` })),
        updateStudent: vi.fn((student: Student) => Promise.resolve(student)),
        deleteStudent: vi.fn(() => Promise.resolve()),
        getSubjects: vi.fn(() => Promise.resolve(structuredClone(subjects))),
        createSubject: vi.fn((draft: SubjectDraft) => Promise.resolve({ ...draft, id: `subject-${++counter}` })),
        deleteSubject: vi.fn(() => Promise.resolve()),
        getRegisters: vi.fn(() => Promise.resolve(structuredClone(registers))),
        createRegister: vi.fn((draft: RegisterDraft) => Promise.resolve({ ...draft, id: `register-${++counter}` })),
        updateRegister: vi.fn((register: Register) => Promise.resolve(register)),
    };
}