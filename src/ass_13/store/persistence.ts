import { createListenerMiddleware } from "@reduxjs/toolkit";
import { todayKey } from "../attendance";
import type { Marks, Selection } from "../types";
import { initialAttendanceState } from "./attendanceSlice";
import { initialFiltersState } from "./filtersSlice";
import type { FiltersState } from "./filtersSlice";
import type { RootState } from "./store";

const STORAGE_KEY = "ass13-attendance";

// Students, subjects and saved registers live on the server. The browser keeps preferences and unsaved marks.
interface SavedState {
    filters: FiltersState;
    selection: Omit<Selection, "date">;
    drafts: Partial<Record<string, Marks>>;
}

export function loadPersistedState(): Partial<RootState> | undefined {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return undefined;
        const saved = JSON.parse(raw) as Partial<SavedState>;
        return {
            filters: {
                students: { ...initialFiltersState.students, ...saved.filters?.students },
                report: { ...initialFiltersState.report, ...saved.filters?.report },
                threshold: saved.filters?.threshold ?? initialFiltersState.threshold,
            },
            attendance: {
                ...initialAttendanceState,
                selection: { ...initialAttendanceState.selection, ...saved.selection, date: todayKey() },
                drafts: saved.drafts ?? {},
            },
        };
    } catch {
        return undefined;
    }
}

export function savePersistedState(state: RootState) {
    try {
        const { semester, subjectId, section } = state.attendance.selection;
        const data: SavedState = {
            filters: state.filters,
            selection: { semester, subjectId, section },
            drafts: state.attendance.drafts,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
        // storage unavailable
    }
}

export function createPersistenceMiddleware(enabled: boolean) {
    const listener = createListenerMiddleware();
    listener.startListening({
        predicate: (_action, currentState, previousState) => {
            if (!enabled) return false;
            const current = currentState as RootState;
            const previous = previousState as RootState;
            return current.filters !== previous.filters
                || current.attendance.selection !== previous.attendance.selection
                || current.attendance.drafts !== previous.attendance.drafts;
        },
        effect: (_action, api) => savePersistedState(api.getState() as RootState),
    });
    return listener.middleware;
}