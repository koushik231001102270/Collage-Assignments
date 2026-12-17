import { createSelector } from "@reduxjs/toolkit";
import {
    classKey, countStatuses, filterEntries, findRegister, flattenRegisters, groupEntries, isBelow, summarize, totalOf,
} from "../attendance";
import type { Marks, ReportRow } from "../types";
import { registersAdapter } from "./attendanceSlice";
import type { RootState } from "./store";
import { studentsAdapter } from "./studentsSlice";
import { subjectsAdapter } from "./subjectsSlice";

export const {
    selectAll: selectAllStudents,
    selectById: selectStudentById,
    selectEntities: selectStudentEntities,
} = studentsAdapter.getSelectors((state: RootState) => state.students);

export const {
    selectAll: selectAllSubjects,
    selectEntities: selectSubjectEntities,
} = subjectsAdapter.getSelectors((state: RootState) => state.subjects);

export const { selectAll: selectAllRegisters } = registersAdapter.getSelectors((state: RootState) => state.attendance);

const EMPTY_MARKS: Marks = {};

function unique<T extends string | number>(values: T[]) {
    return [...new Set(values)].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

// ---------- students ----------

const selectStudentFilters = (state: RootState) => state.filters.students;
export const selectThreshold = (state: RootState) => state.filters.threshold;

export const selectFilteredStudents = createSelector(
    [selectAllStudents, selectStudentFilters],
    (students, { search, department, semester, section }) => {
        const query = search.trim().toLowerCase();
        return students.filter((student) =>
            (department === "all" || student.department === department)
            && (semester === 0 || student.semester === semester)
            && (section === "all" || student.section === section)
            && (!query || student.rollNo.toLowerCase().includes(query) || student.name.toLowerCase().includes(query)));
    },
);

export const selectStudentFacets = createSelector([selectAllStudents], (students) => ({
    departments: unique(students.map((student) => student.department)),
    semesters: unique(students.map((student) => student.semester)),
    sections: unique(students.map((student) => student.section)),
}));

// ---------- the class being marked ----------

const selectSelection = (state: RootState) => state.attendance.selection;
const selectSelectedSemester = (state: RootState) => state.attendance.selection.semester;
const selectSelectedSubjectId = (state: RootState) => state.attendance.selection.subjectId;
const selectSelectedSection = (state: RootState) => state.attendance.selection.section;
const selectDrafts = (state: RootState) => state.attendance.drafts;

export const selectSubjectSemesters = createSelector([selectAllSubjects], (subjects) =>
    unique(subjects.map((subject) => subject.semester)));

export const selectSemesterSubjects = createSelector([selectAllSubjects, selectSelectedSemester], (subjects, semester) =>
    subjects.filter((subject) => subject.semester === semester));

export const selectSelectedSubject = createSelector(
    [selectSubjectEntities, selectSelectedSubjectId, selectSelectedSemester],
    (subjects, subjectId, semester) => {
        const subject = subjects[subjectId];
        return subject && subject.semester === semester ? subject : undefined;
    },
);

export const selectClassSections = createSelector([selectAllStudents, selectSelectedSubject], (students, subject) =>
    subject
        ? unique(students
            .filter((student) => student.department === subject.department && student.semester === subject.semester)
            .map((student) => student.section))
        : []);

export const selectRoster = createSelector(
    [selectAllStudents, selectSelectedSubject, selectSelectedSection],
    (students, subject, section) =>
        subject
            ? students.filter((student) =>
                student.department === subject.department && student.semester === subject.semester && student.section === section)
            : [],
);

export const selectSavedRegister = createSelector([selectAllRegisters, selectSelection], (registers, selection) =>
    findRegister(registers, selection));

export const selectHasDraft = (state: RootState) =>
    state.attendance.drafts[classKey(state.attendance.selection)] !== undefined;

export const selectCurrentMarks = createSelector(
    [selectDrafts, selectSelection, selectSavedRegister],
    (drafts, selection, saved): Marks => drafts[classKey(selection)] ?? saved?.marks ?? EMPTY_MARKS,
);

export const selectClassSummary = createSelector([selectRoster, selectCurrentMarks], (roster, marks) => {
    const counts = countStatuses(roster.map((student) => marks[student.id]));
    return { total: roster.length, counts, unmarked: roster.length - totalOf(counts) };
});

// ---------- reports ----------

const selectReportSemester = (state: RootState) => state.filters.report.semester;
const selectReportSubjectId = (state: RootState) => state.filters.report.subjectId;
const selectReportStudentId = (state: RootState) => state.filters.report.studentId;
const selectReportFrom = (state: RootState) => state.filters.report.from;
const selectReportTo = (state: RootState) => state.filters.report.to;
const selectReportGroupBy = (state: RootState) => state.filters.report.groupBy;

export const selectSemesters = createSelector([selectAllStudents, selectAllSubjects], (students, subjects) =>
    unique([...students.map((student) => student.semester), ...subjects.map((subject) => subject.semester)]));

export const selectReportSubjects = createSelector([selectAllSubjects, selectReportSemester], (subjects, semester) =>
    subjects.filter((subject) => semester === 0 || subject.semester === semester));

export const selectReportStudents = createSelector([selectAllStudents, selectReportSemester], (students, semester) =>
    students.filter((student) => semester === 0 || student.semester === semester));

export const selectEntries = createSelector([selectAllRegisters, selectStudentEntities], (registers, students) =>
    flattenRegisters(registers, students));

export const selectReportEntries = createSelector(
    [selectEntries, selectReportSemester, selectReportSubjectId, selectReportStudentId, selectReportFrom, selectReportTo],
    (entries, semester, subjectId, studentId, from, to) => filterEntries(entries, { semester, subjectId, studentId, from, to }),
);

export const selectReportSummary = createSelector([selectReportEntries], (entries) => summarize(entries));

export const selectReportRows = createSelector(
    [selectReportEntries, selectReportGroupBy, selectStudentEntities, selectSubjectEntities],
    (entries, groupBy, students, subjects) => groupEntries(entries, groupBy, { students, subjects }),
);

export const selectLowAttendance = createSelector(
    [selectReportEntries, selectThreshold, selectStudentEntities, selectSubjectEntities],
    (entries, threshold, students, subjects) =>
        groupEntries(entries, "student", { students, subjects })
            .filter((row) => isBelow(row.percent, threshold))
            .sort((a, b) => a.percent - b.percent),
);

export const selectStudentStats = createSelector(
    [selectEntries, selectStudentEntities, selectSubjectEntities],
    (entries, students, subjects): Partial<Record<string, ReportRow>> =>
        Object.fromEntries(groupEntries(entries, "student", { students, subjects }).map((row) => [row.key, row])),
);

export const selectClassesBySubject = createSelector([selectAllRegisters], (registers) => {
    const counts: Partial<Record<string, number>> = {};
    for (const register of registers) counts[register.subjectId] = (counts[register.subjectId] ?? 0) + 1;
    return counts;
});