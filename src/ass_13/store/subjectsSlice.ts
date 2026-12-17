import { createEntityAdapter, createSlice, isAnyOf } from "@reduxjs/toolkit";
import { errorMessage } from "../api";
import type { RequestStatus, Subject, SubjectDraft } from "../types";
import { firstError, normalizeSubject, validateSubject } from "../validation";
import { createAppAsyncThunk } from "./typed";

interface SubjectsMeta {
    status: RequestStatus;
    error: string | null;
    mutation: RequestStatus;
    mutationError: string | null;
}

export const subjectsAdapter = createEntityAdapter<Subject>({
    sortComparer: (a, b) => a.code.localeCompare(b.code),
});

export const initialSubjectsState = subjectsAdapter.getInitialState<SubjectsMeta>({
    status: "idle", error: null, mutation: "idle", mutationError: null,
});

export const fetchSubjects = createAppAsyncThunk(
    "subjects/fetch",
    async (_: void, { extra, rejectWithValue }) => {
        try {
            return await extra.api.getSubjects();
        } catch (error) {
            return rejectWithValue(errorMessage(error));
        }
    },
    { condition: (_, { getState }) => getState().subjects.status !== "loading" },
);

export const createSubject = createAppAsyncThunk(
    "subjects/create",
    async (draft: SubjectDraft, { getState, extra, rejectWithValue }) => {
        const clean = normalizeSubject(draft);
        const problem = firstError(validateSubject(clean, Object.values(getState().subjects.entities)));
        if (problem) return rejectWithValue(problem);
        try {
            return await extra.api.createSubject(clean);
        } catch (error) {
            return rejectWithValue(errorMessage(error));
        }
    },
);

export const deleteSubject = createAppAsyncThunk(
    "subjects/delete",
    async (id: string, { getState, extra, rejectWithValue }) => {
        const used = Object.values(getState().attendance.entities).some((register) => register.subjectId === id);
        if (used) return rejectWithValue("This subject has saved attendance, so it can't be deleted.");
        try {
            await extra.api.deleteSubject(id);
            return id;
        } catch (error) {
            return rejectWithValue(errorMessage(error));
        }
    },
);

const subjectsSlice = createSlice({
    name: "subjects",
    initialState: initialSubjectsState,
    reducers: {
        mutationReset(state) {
            state.mutation = "idle";
            state.mutationError = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchSubjects.pending, (state) => {
                state.status = "loading";
                state.error = null;
            })
            .addCase(fetchSubjects.fulfilled, (state, action) => {
                state.status = "succeeded";
                subjectsAdapter.setAll(state, action.payload);
            })
            .addCase(fetchSubjects.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.payload ?? action.error.message ?? "Couldn't load subjects.";
            })
            .addCase(createSubject.fulfilled, (state, action) => {
                subjectsAdapter.addOne(state, action.payload);
            })
            .addCase(deleteSubject.fulfilled, (state, action) => {
                subjectsAdapter.removeOne(state, action.payload);
            })
            .addMatcher(isAnyOf(createSubject.pending, deleteSubject.pending), (state) => {
                state.mutation = "loading";
                state.mutationError = null;
            })
            .addMatcher(isAnyOf(createSubject.fulfilled, deleteSubject.fulfilled), (state) => {
                state.mutation = "succeeded";
            })
            .addMatcher(isAnyOf(createSubject.rejected, deleteSubject.rejected), (state, action) => {
                state.mutation = "failed";
                state.mutationError = action.payload ?? action.error.message ?? "Couldn't save the subject.";
            });
    },
});

export const { mutationReset: subjectMutationReset } = subjectsSlice.actions;
export default subjectsSlice.reducer;