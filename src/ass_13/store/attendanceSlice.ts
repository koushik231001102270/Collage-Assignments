import { createEntityAdapter, createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { errorMessage } from "../api";
import { classKey, findConflicts, findRegister, todayKey } from "../attendance";
import type { Marks, Register, RegisterDraft, RequestStatus, Selection, Status } from "../types";
import { createAppAsyncThunk } from "./typed";

interface AttendanceMeta {
    status: RequestStatus;
    error: string | null;
    selection: Selection;
    drafts: Partial<Record<string, Marks>>;
    save: RequestStatus;
    saveError: string | null;
}

export const registersAdapter = createEntityAdapter<Register>({
    sortComparer: (a, b) =>
        a.date.localeCompare(b.date) || a.subjectId.localeCompare(b.subjectId) || a.section.localeCompare(b.section),
});

export const initialAttendanceState = registersAdapter.getInitialState<AttendanceMeta>({
    status: "idle",
    error: null,
    selection: { date: todayKey(), semester: 5, subjectId: "", section: "A" },
    drafts: {},
    save: "idle",
    saveError: null,
});

type AttendanceState = typeof initialAttendanceState;

// The marks being edited for the selected class. A new draft starts from the saved register.
function editableMarks(state: AttendanceState): Marks {
    const key = classKey(state.selection);
    let marks = state.drafts[key];
    if (!marks) {
        const saved = findRegister(Object.values(state.entities), state.selection);
        marks = { ...saved?.marks };
        state.drafts[key] = marks;
    }
    return marks;
}

export const fetchRegisters = createAppAsyncThunk(
    "attendance/fetch",
    async (_: void, { extra, rejectWithValue }) => {
        try {
            return await extra.api.getRegisters();
        } catch (error) {
            return rejectWithValue(errorMessage(error));
        }
    },
    { condition: (_, { getState }) => getState().attendance.status !== "loading" },
);

export const saveRegister = createAppAsyncThunk(
    "attendance/save",
    async (studentIds: string[], { getState, extra, rejectWithValue }) => {
        const { attendance, students } = getState();
        const { date, semester, subjectId, section } = attendance.selection;
        if (!subjectId) return rejectWithValue("Choose a subject first.");
        if (date > todayKey()) return rejectWithValue("Attendance can't be marked for a future date.");
        if (studentIds.length === 0) return rejectWithValue("No students are registered for this class.");

        const registers = Object.values(attendance.entities);
        const existing = findRegister(registers, attendance.selection);
        const current: Marks = attendance.drafts[classKey(attendance.selection)] ?? existing?.marks ?? {};
        const missing = studentIds.filter((id) => !current[id]);
        if (missing.length > 0) return rejectWithValue(`Mark every student before saving. ${missing.length} not marked yet.`);

        // One mark per student, and only for students in this class.
        const marks = Object.fromEntries(studentIds.map((id): [string, Status] => [id, current[id]]));
        const conflicts = findConflicts(registers, { date, subjectId, marks }, existing?.id);
        if (conflicts.length > 0) {
            const names = conflicts.map((id) => students.entities[id]?.name ?? id).join(", ");
            return rejectWithValue(`Already recorded for this subject and date in another section: ${names}.`);
        }

        const draft: RegisterDraft = { date, subjectId, semester, section, marks, updatedAt: new Date().toISOString() };
        try {
            return existing
                ? await extra.api.updateRegister({ ...draft, id: existing.id })
                : await extra.api.createRegister(draft);
        } catch (error) {
            return rejectWithValue(errorMessage(error));
        }
    },
);

const attendanceSlice = createSlice({
    name: "attendance",
    initialState: initialAttendanceState,
    reducers: {
        selectionChanged(state, action: PayloadAction<Partial<Selection>>) {
            state.selection = { ...state.selection, ...action.payload };
            state.save = "idle";
            state.saveError = null;
        },
        statusMarked(state, action: PayloadAction<{ studentId: string; status: Status }>) {
            editableMarks(state)[action.payload.studentId] = action.payload.status;
            state.save = "idle";
            state.saveError = null;
        },
        allMarked(state, action: PayloadAction<{ studentIds: string[]; status: Status }>) {
            const marks = editableMarks(state);
            for (const id of action.payload.studentIds) marks[id] = action.payload.status;
            state.save = "idle";
            state.saveError = null;
        },
        draftDiscarded(state) {
            delete state.drafts[classKey(state.selection)];
            state.save = "idle";
            state.saveError = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchRegisters.pending, (state) => {
                state.status = "loading";
                state.error = null;
            })
            .addCase(fetchRegisters.fulfilled, (state, action) => {
                state.status = "succeeded";
                registersAdapter.setAll(state, action.payload);
            })
            .addCase(fetchRegisters.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.payload ?? action.error.message ?? "Couldn't load attendance.";
            })
            .addCase(saveRegister.pending, (state) => {
                state.save = "loading";
                state.saveError = null;
            })
            .addCase(saveRegister.fulfilled, (state, action) => {
                state.save = "succeeded";
                registersAdapter.setOne(state, action.payload);
                delete state.drafts[classKey(action.payload)];
            })
            .addCase(saveRegister.rejected, (state, action) => {
                state.save = "failed";
                state.saveError = action.payload ?? action.error.message ?? "Couldn't save attendance.";
            });
    },
});

export const { selectionChanged, statusMarked, allMarked, draftDiscarded } = attendanceSlice.actions;
export default attendanceSlice.reducer;