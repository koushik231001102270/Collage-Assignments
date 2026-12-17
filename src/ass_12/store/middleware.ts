import { isAction, isAnyOf, isFulfilled, isPending, isRejected } from "@reduxjs/toolkit";
import type { Middleware } from "@reduxjs/toolkit";
import { formatMoney } from "../pricing";
import { activityLogged } from "./activitySlice";
import { loggedOut, login } from "./authSlice";
import { couponApplied, itemAdded, itemRemoved, quantityChanged } from "./cartSlice";
import { placeOrder } from "./ordersSlice";
import { fetchProducts } from "./productsSlice";
import type { RootState } from "./store";

const isRequestStart = isPending();
const isRequestEnd = isAnyOf(isFulfilled(), isRejected());
const startedAt = new Map<string, number>();

// Logs every action in development: which slices changed, and how long async requests took.
export const loggerMiddleware: Middleware<object, RootState> = (api) => (next) => (action) => {
    if (!import.meta.env.DEV || import.meta.env.MODE === "test" || !isAction(action)) return next(action);

    const before = api.getState();
    const result = next(action);
    const after = api.getState();
    const changed = (Object.keys(after) as (keyof RootState)[]).filter((key) => after[key] !== before[key]);

    let timing = "";
    if (isRequestStart(action)) startedAt.set(action.meta.requestId, performance.now());
    if (isRequestEnd(action)) {
        const start = startedAt.get(action.meta.requestId);
        startedAt.delete(action.meta.requestId);
        if (start !== undefined) timing = ` (${Math.round(performance.now() - start)} ms)`;
    }

    console.groupCollapsed(`action ${action.type}${timing}`);
    console.log("changed slices:", changed.length ? changed.join(", ") : "none");
    console.log("action:", action);
    console.log("next state:", after);
    console.groupEnd();
    return result;
};

function describe(action: unknown): [string, string] | null {
    if (itemAdded.match(action)) return ["Added to cart", `${action.payload.quantity} × ${action.payload.product.title}`];
    if (quantityChanged.match(action)) return ["Quantity changed", `Product ${action.payload.id} → ${action.payload.quantity}`];
    if (itemRemoved.match(action)) return ["Removed from cart", `Product ${action.payload}`];
    if (couponApplied.match(action)) return ["Coupon tried", action.payload.trim().toUpperCase()];
    if (fetchProducts.fulfilled.match(action)) return ["Products loaded", `${action.payload.length} products`];
    if (fetchProducts.rejected.match(action)) return ["Products failed", action.payload ?? "Unknown error"];
    if (login.fulfilled.match(action)) return ["Signed in", action.payload.email];
    if (login.rejected.match(action)) return ["Sign-in failed", action.payload ?? "Unknown error"];
    if (loggedOut.match(action)) return ["Signed out", ""];
    if (placeOrder.fulfilled.match(action)) return ["Order placed", `${action.payload.id} · ${formatMoney(action.payload.totals.total)}`];
    if (placeOrder.rejected.match(action)) return ["Checkout failed", action.payload ?? "Unknown error"];
    return null;
}

// Analytics: records the actions that matter to the business in the activity slice.
export const analyticsMiddleware: Middleware<object, RootState> = (api) => (next) => (action) => {
    const result = next(action);
    const event = describe(action);
    if (event) api.dispatch(activityLogged(event[0], event[1]));
    return result;
};