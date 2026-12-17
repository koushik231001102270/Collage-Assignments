import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { DEFAULT_THRESHOLD } from "../attendance";
import type { GroupBy, ReportFilters } from "../types";

export interface StudentFilters {
    search: string;
    department: string;
    semester: number;
    section: string;
}

export interface FiltersState {
    students: StudentFilters;
    report: ReportFilters & { groupBy: GroupBy };
    threshold: number;
}

export const initialFiltersState: FiltersState = {
    students: { search: "", department: "all", semester: 0, section: "all" },
    report: { semester: 0, subjectId: "all", studentId: "all", from: "", to: "", groupBy: "student" },
    threshold: DEFAULT_THRESHOLD,
};

const filtersSlice = createSlice({
    name: "filters",
    initialState: initialFiltersState,
    reducers: {
        studentSearchChanged(state, action: PayloadAction<string>) {
            state.students.search = action.payload;
        },
        studentFiltersChanged(state, action: PayloadAction<Partial<StudentFilters>>) {
            Object.assign(state.students, action.payload);
        },
        studentFiltersReset(state) {
            state.students = initialFiltersState.students;
        },
        reportFiltersChanged(state, action: PayloadAction<Partial<FiltersState["report"]>>) {
            Object.assign(state.report, action.payload);
        },
        reportFiltersReset(state) {
            state.report = { ...initialFiltersState.report, groupBy: state.report.groupBy };
        },
        thresholdChanged(state, action: PayloadAction<number>) {
            state.threshold = Math.min(100, Math.max(0, Math.round(action.payload))) || 0;
        },
    },
});

export const {
    studentSearchChanged, studentFiltersChanged, studentFiltersReset,
    reportFiltersChanged, reportFiltersReset, thresholdChanged,
} = filtersSlice.actions;
export default filtersSlice.reducer;