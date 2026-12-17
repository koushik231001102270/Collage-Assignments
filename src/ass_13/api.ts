import type { Register, RegisterDraft, Student, StudentDraft, Subject, SubjectDraft } from "./types";

export const API_URL = "http://localhost:3013";

export interface Api {
    getStudents: () => Promise<Student[]>;
    createStudent: (draft: StudentDraft) => Promise<Student>;
    updateStudent: (student: Student) => Promise<Student>;
    deleteStudent: (id: string) => Promise<void>;
    getSubjects: () => Promise<Subject[]>;
    createSubject: (draft: SubjectDraft) => Promise<Subject>;
    deleteSubject: (id: string) => Promise<void>;
    getRegisters: () => Promise<Register[]>;
    createRegister: (draft: RegisterDraft) => Promise<Register>;
    updateRegister: (register: Register) => Promise<Register>;
}

export function errorMessage(error: unknown) {
    return error instanceof Error ? error.message : "Something went wrong.";
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    let response: Response;
    try {
        response = await fetch(API_URL + path, {
            ...init,
            headers: init.body ? { "Content-Type": "application/json" } : undefined,
        });
    } catch {
        throw new Error("Can't reach the attendance server. Start it with npm run api:13.");
    }
    if (response.status === 404) throw new Error("That record no longer exists on the server.");
    if (!response.ok) throw new Error(`The server replied ${response.status}.`);
    const text = await response.text();
    return (text ? JSON.parse(text) : null) as T;
}

function send<T>(method: "POST" | "PUT", path: string, body: unknown) {
    return request<T>(path, { method, body: JSON.stringify(body) });
}

async function remove(path: string) {
    await request<unknown>(path, { method: "DELETE" });
}

export const jsonServerApi: Api = {
    getStudents: () => request<Student[]>("/students"),
    createStudent: (draft) => send<Student>("POST", "/students", draft),
    updateStudent: (student) => send<Student>("PUT", `/students/${encodeURIComponent(student.id)}`, student),
    deleteStudent: (id) => remove(`/students/${encodeURIComponent(id)}`),
    getSubjects: () => request<Subject[]>("/subjects"),
    createSubject: (draft) => send<Subject>("POST", "/subjects", draft),
    deleteSubject: (id) => remove(`/subjects/${encodeURIComponent(id)}`),
    getRegisters: () => request<Register[]>("/attendance"),
    createRegister: (draft) => send<Register>("POST", "/attendance", draft),
    updateRegister: (register) => send<Register>("PUT", `/attendance/${encodeURIComponent(register.id)}`, register),
};