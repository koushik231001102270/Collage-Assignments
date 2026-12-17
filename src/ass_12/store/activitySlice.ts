import { createSlice, nanoid } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

export interface ActivityEvent {
    id: string;
    label: string;
    detail: string;
    at: string;
}

interface ActivityState {
    events: ActivityEvent[];
}

const initialState: ActivityState = { events: [] };
const LIMIT = 30;

const activitySlice = createSlice({
    name: "activity",
    initialState,
    reducers: {
        activityLogged: {
            reducer(state, action: PayloadAction<ActivityEvent>) {
                state.events = [action.payload, ...state.events].slice(0, LIMIT);
            },
            prepare(label: string, detail: string) {
                return { payload: { id: nanoid(), label, detail, at: new Date().toISOString() } };
            },
        },
        activityCleared() {
            return initialState;
        },
    },
});

export const { activityLogged, activityCleared } = activitySlice.actions;
export default activitySlice.reducer;