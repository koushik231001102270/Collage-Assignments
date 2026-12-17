import { createListenerMiddleware } from "@reduxjs/toolkit";
import type { Order, Session } from "../types";
import { initialAuthState } from "./authSlice";
import { initialCartState } from "./cartSlice";
import type { CartState } from "./cartSlice";
import { initialOrdersState } from "./ordersSlice";
import { initialPreferencesState } from "./preferencesSlice";
import type { PreferencesState } from "./preferencesSlice";
import type { RootState } from "./store";

const STORAGE_KEY = "ass12-shop";

interface SavedState {
    cart: CartState;
    preferences: Pick<PreferencesState, "category" | "sort" | "minRating">;
    session: Session | null;
    orders: Order[];
}

export function loadPersistedState(): Partial<RootState> | undefined {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return undefined;
        const saved = JSON.parse(raw) as SavedState;
        const session = saved.session && saved.session.expiresAt > Date.now() ? saved.session : null;
        return {
            cart: { ...initialCartState, ...saved.cart, couponError: null },
            preferences: { ...initialPreferencesState, ...saved.preferences },
            auth: { ...initialAuthState, session },
            orders: { ...initialOrdersState, list: saved.orders ?? [] },
        };
    } catch {
        return undefined;
    }
}

export function savePersistedState(state: RootState) {
    try {
        const { category, sort, minRating } = state.preferences;
        const data: SavedState = {
            cart: state.cart,
            preferences: { category, sort, minRating },
            session: state.auth.session,
            orders: state.orders.list,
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
            return current.cart !== previous.cart
                || current.preferences !== previous.preferences
                || current.auth.session !== previous.auth.session
                || current.orders.list !== previous.orders.list;
        },
        effect: (_action, api) => savePersistedState(api.getState() as RootState),
    });
    return listener.middleware;
}