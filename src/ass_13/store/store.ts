import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { jsonServerApi } from "../api";
import type { Api } from "../api";
import attendance from "./attendanceSlice";
import filters from "./filtersSlice";
import { createMonitorMiddleware, logRequest, loggerMiddleware } from "./middleware";
import type { RequestEvent } from "./middleware";
import { createPersistenceMiddleware } from "./persistence";
import students from "./studentsSlice";
import subjects from "./subjectsSlice";

export const rootReducer = combineReducers({ students, subjects, attendance, filters });

export type RootState = ReturnType<typeof rootReducer>;

interface StoreOptions {
    api?: Api;
    preloadedState?: Partial<RootState>;
    persist?: boolean;
    onRequest?: (event: RequestEvent) => void;
}

export function createAppStore({
    api = jsonServerApi, preloadedState, persist = true, onRequest = logRequest,
}: StoreOptions = {}) {
    return configureStore({
        reducer: rootReducer,
        preloadedState,
        middleware: (getDefaultMiddleware) =>
            getDefaultMiddleware({ thunk: { extraArgument: { api } } })
                .prepend(createPersistenceMiddleware(persist))
                .concat(createMonitorMiddleware(onRequest), loggerMiddleware),
    });
}

export type AppStore = ReturnType<typeof createAppStore>;
export type AppDispatch = AppStore["dispatch"];