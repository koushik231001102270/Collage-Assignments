import { describe, expect, it } from "vitest";
import {
    countStatuses, filterEntries, findConflicts, flattenRegisters, formatPercent, groupEntries, percentOf, rowsToCSV,
} from "../attendance";
import type { ReportFilters } from "../types";
import { normalizeStudent, validateStudent } from "../validation";
import { registers, students, subjects } from "./fixtures";

const lookups = {
    students: Object.fromEntries(students.map((student) => [student.id, student])),
    subjects: Object.fromEntries(subjects.map((subject) => [subject.id, subject])),
};
const entries = flattenRegisters(registers, lookups.students);
const allTime: ReportFilters = { semester: 0, subjectId: "all", studentId: "all", from: "", to: "" };

describe("attendance calculations", () => {
    it("counts late, internship placed and official engagement as attended", () => {
        const counts = countStatuses(["P", "L", "A", "PL", "E"]);
        expect(counts).toEqual({ P: 1, L: 1, A: 1, PL: 1, E: 1 });
        expect(percentOf(counts)).toBe(80);
    });

    it("has no percentage before any class is marked", () => {
        expect(percentOf(countStatuses([]))).toBeNull();
        expect(formatPercent(null)).toBe("—");
        expect(formatPercent(66.7)).toBe("66.7%");
    });

    it("works out each student's percentage", () => {
        const rows = groupEntries(entries, "student", lookups);
        expect(rows.map((row) => [row.key, row.attended, row.total, row.percent])).toEqual([
            ["s1", 2, 3, 66.7],
            ["s2", 1, 3, 33.3],
            ["s3", 0, 1, 0],
        ]);
    });

    it("summarizes by subject, day and month", () => {
        expect(groupEntries(entries, "subject", lookups).map((row) => [row.label, row.percent])).toEqual([
            ["CS501 · Compiler Design", 60],
            ["CS502 · Computer Networks", 0],
        ]);
        expect(groupEntries(entries, "day", lookups).map((row) => [row.key, row.classes])).toEqual([
            ["2026-11-09", 1],
            ["2026-12-07", 2],
            ["2026-12-08", 1],
        ]);
        expect(groupEntries(entries, "month", lookups).map((row) => [row.key, row.percent])).toEqual([
            ["2026-11", 50],
            ["2026-12", 40],
        ]);
    });

    it("filters by semester, subject, student and date range", () => {
        expect(filterEntries(entries, { ...allTime, subjectId: "cs502" })).toHaveLength(2);
        expect(filterEntries(entries, { ...allTime, studentId: "s1", from: "2026-12-01" }).map((entry) => entry.status)).toEqual(["L", "A"]);
        expect(filterEntries(entries, { ...allTime, semester: 3 })).toEqual([]);
        expect(filterEntries(entries, { ...allTime, to: "2026-11-30" })).toHaveLength(2);
    });

    it("finds students already recorded for the same subject and date", () => {
        const draft = { date: "2026-12-07", subjectId: "cs501", marks: { s3: "P" as const, s1: "P" as const } };
        expect(findConflicts(registers, draft, "r2")).toEqual(["s3"]);
        expect(findConflicts(registers, { ...draft, date: "2026-12-14" })).toEqual([]);
    });

    it("exports report rows as CSV", () => {
        const csv = rowsToCSV(groupEntries(entries, "subject", lookups), "subject", 45);
        const [header, first] = csv.split("\n");
        expect(header).toBe("Subject,Details,Classes,Present,Late,Absent,Internship placed,Official engagement,Total marks,Attended,Attendance %,Below 45%");
        expect(first).toBe("CS501 · Compiler Design,CSE · Semester 5,3,1,1,2,1,0,5,3,60,No");

        const [row] = groupEntries(entries, "student", lookups);
        const quoted = rowsToCSV([{ ...row, label: 'Das, "Rohan"' }], "student", 45);
        expect(quoted.split("\n")[1]).toBe('"Das, ""Rohan""",CSE23001,3,1,1,1,0,0,3,2,66.7,No');
    });
});

describe("student validation", () => {
    it("tidies and accepts a valid student", () => {
        const draft = normalizeStudent({
            rollNo: " cse23099 ", name: "  Riya   Sen ", email: "Riya@Example.edu", department: "CSE", semester: 5, section: "A",
        });
        expect(draft).toMatchObject({ rollNo: "CSE23099", name: "Riya Sen", email: "riya@example.edu" });
        expect(validateStudent(draft, students)).toEqual({});
    });

    it("rejects a duplicate student ID and a bad email", () => {
        const copy = normalizeStudent({
            rollNo: "cse23001", name: "New Student", email: "not-an-email", department: "CSE", semester: 5, section: "A",
        });
        expect(validateStudent(copy, students)).toEqual({
            rollNo: "CSE23001 already belongs to another student.",
            email: "Enter a valid email address.",
        });
        const own = normalizeStudent({
            rollNo: "CSE23001", name: "Aarav Sharma", email: "aarav@example.edu", department: "CSE", semester: 5, section: "A",
        });
        expect(validateStudent(own, students, "s1")).toEqual({});
    });
});