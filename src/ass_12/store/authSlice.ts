import { createSlice } from "@reduxjs/toolkit";
import { errorMessage } from "../api";
import type { Credentials, RequestStatus, Session } from "../types";
import { createAppAsyncThunk } from "./typed";

export interface AuthState {
    session: Session | null;
    status: RequestStatus;
    error: string | null;
}

export const initialAuthState: AuthState = { session: null, status: "idle", error: null };

export const login = createAppAsyncThunk(
    "auth/login",
    async (credentials: Credentials, { extra, rejectWithValue }) => {
        try {
            return await extra.api.login(credentials);
        } catch (error) {
            return rejectWithValue(errorMessage(error));
        }
    },
);

const authSlice = createSlice({
    name: "auth",
    initialState: initialAuthState,
    reducers: {
        loggedOut() {
            return initialAuthState;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(login.pending, (state) => {
                state.status = "loading";
                state.error = null;
            })
            .addCase(login.fulfilled, (state, action) => {
                state.status = "succeeded";
                state.session = action.payload;
            })
            .addCase(login.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.payload ?? "Couldn't sign in.";
            });
    },
});

export const { loggedOut } = authSlice.actions;
export default authSlice.reducer;