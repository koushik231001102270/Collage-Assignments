import { createEntityAdapter, createSlice, isAnyOf } from "@reduxjs/toolkit";
import { errorMessage } from "../api";
import type { RequestStatus, Student, StudentDraft } from "../types";
import { firstError, normalizeStudent, validateStudent } from "../validation";
import { createAppAsyncThunk } from "./typed";

interface StudentsMeta {
    status: RequestStatus;
    error: string | null;
    mutation: RequestStatus;
    mutationError: string | null;
}

export const studentsAdapter = createEntityAdapter<Student>({
    sortComparer: (a, b) => a.rollNo.localeCompare(b.rollNo),
});

export const initialStudentsState = studentsAdapter.getInitialState<StudentsMeta>({
    status: "idle", error: null, mutation: "idle", mutationError: null,
});

export const fetchStudents = createAppAsyncThunk(
    "students/fetch",
    async (_: void, { extra, rejectWithValue }) => {
        try {
            return await extra.api.getStudents();
        } catch (error) {
            return rejectWithValue(errorMessage(error));
        }
    },
    { condition: (_, { getState }) => getState().students.status !== "loading" },
);

export const createStudent = createAppAsyncThunk(
    "students/create",
    async (draft: StudentDraft, { getState, extra, rejectWithValue }) => {
        const clean = normalizeStudent(draft);
        const problem = firstError(validateStudent(clean, Object.values(getState().students.entities)));
        if (problem) return rejectWithValue(problem);
        try {
            return await extra.api.createStudent(clean);
        } catch (error) {
            return rejectWithValue(errorMessage(error));
        }
    },
);

export const updateStudent = createAppAsyncThunk(
    "students/update",
    async (student: Student, { getState, extra, rejectWithValue }) => {
        const clean = normalizeStudent(student);
        const problem = firstError(validateStudent(clean, Object.values(getState().students.entities), student.id));
        if (problem) return rejectWithValue(problem);
        try {
            return await extra.api.updateStudent({ ...clean, id: student.id });
        } catch (error) {
            return rejectWithValue(errorMessage(error));
        }
    },
);

export const deleteStudent = createAppAsyncThunk(
    "students/delete",
    async (id: string, { extra, rejectWithValue }) => {
        try {
            await extra.api.deleteStudent(id);
            return id;
        } catch (error) {
            return rejectWithValue(errorMessage(error));
        }
    },
);

const studentsSlice = createSlice({
    name: "students",
    initialState: initialStudentsState,
    reducers: {
        mutationReset(state) {
            state.mutation = "idle";
            state.mutationError = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchStudents.pending, (state) => {
                state.status = "loading";
                state.error = null;
            })
            .addCase(fetchStudents.fulfilled, (state, action) => {
                state.status = "succeeded";
                studentsAdapter.setAll(state, action.payload);
            })
            .addCase(fetchStudents.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.payload ?? action.error.message ?? "Couldn't load students.";
            })
            .addCase(createStudent.fulfilled, (state, action) => {
                studentsAdapter.addOne(state, action.payload);
            })
            .addCase(updateStudent.fulfilled, (state, action) => {
                studentsAdapter.setOne(state, action.payload);
            })
            .addCase(deleteStudent.fulfilled, (state, action) => {
                studentsAdapter.removeOne(state, action.payload);
            })
            .addMatcher(isAnyOf(createStudent.pending, updateStudent.pending, deleteStudent.pending), (state) => {
                state.mutation = "loading";
                state.mutationError = null;
            })
            .addMatcher(isAnyOf(createStudent.fulfilled, updateStudent.fulfilled, deleteStudent.fulfilled), (state) => {
                state.mutation = "succeeded";
            })
            .addMatcher(isAnyOf(createStudent.rejected, updateStudent.rejected, deleteStudent.rejected), (state, action) => {
                state.mutation = "failed";
                state.mutationError = action.payload ?? action.error.message ?? "Couldn't save the student.";
            });
    },
});

export const { mutationReset: studentMutationReset } = studentsSlice.actions;
export default studentsSlice.reducer;