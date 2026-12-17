import { isAction, isAnyOf, isFulfilled, isPending, isRejected } from "@reduxjs/toolkit";
import type { Middleware } from "@reduxjs/toolkit";
import type { RootState } from "./store";

export interface RequestEvent {
    type: string;
    outcome: "fulfilled" | "rejected";
    ms: number;
    error?: string;
}

const SLOW_MS = 1000;
const logging = import.meta.env.DEV && import.meta.env.MODE !== "test";
const isRequestStart = isPending();
const isRequestEnd = isAnyOf(isFulfilled(), isRejected());
const isRequestFailed = isRejected();

// Logs every action in development, with the slices it changed.
export const loggerMiddleware: Middleware<object, RootState> = (api) => (next) => (action) => {
    if (!logging || !isAction(action)) return next(action);

    const before = api.getState();
    const result = next(action);
    const after = api.getState();
    const changed = (Object.keys(after) as (keyof RootState)[]).filter((key) => after[key] !== before[key]);

    console.groupCollapsed(`action ${action.type}`);
    console.log("changed slices:", changed.length ? changed.join(", ") : "none");
    console.log("action:", action);
    console.log("next state:", after);
    console.groupEnd();
    return result;
};

export function logRequest(event: RequestEvent) {
    if (!logging) return;
    const text = `request ${event.type} ${event.outcome} in ${event.ms} ms`;
    if (event.outcome === "rejected") console.warn(text, event.error);
    else if (event.ms > SLOW_MS) console.warn(`${text}, slower than ${SLOW_MS} ms`);
    else console.info(text);
}

// Watches every async thunk: how long it took and whether it failed.
export function createMonitorMiddleware(report: (event: RequestEvent) => void): Middleware<object, RootState> {
    const startedAt = new Map<string, number>();
    return () => (next) => (action) => {
        if (isRequestStart(action)) startedAt.set(action.meta.requestId, performance.now());
        const result = next(action);
        if (isRequestEnd(action)) {
            const start = startedAt.get(action.meta.requestId);
            startedAt.delete(action.meta.requestId);
            if (start !== undefined) {
                const type = action.type.replace(/\/(fulfilled|rejected)$/, "");
                const ms = Math.round(performance.now() - start);
                if (isRequestFailed(action)) {
                    report({ type, outcome: "rejected", ms, error: String(action.payload ?? action.error.message ?? "Unknown error") });
                } else {
                    report({ type, outcome: "fulfilled", ms });
                }
            }
        }
        return result;
    };
}