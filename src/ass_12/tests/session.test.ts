import { afterEach, describe, expect, it, vi } from "vitest";
import { DEMO_ACCOUNT } from "../api";
import { initialAuthState, login } from "../store/authSlice";
import { itemAdded } from "../store/cartSlice";
import { placeOrder } from "../store/ordersSlice";
import { loadPersistedState } from "../store/persistence";
import { sortChanged } from "../store/preferencesSlice";
import { createAppStore } from "../store/store";
import { createFakeApi, details, products, session } from "./fixtures";

function signedInStore() {
    const api = createFakeApi();
    const store = createAppStore({ api, persist: false, preloadedState: { auth: { ...initialAuthState, session } } });
    return { api, store };
}

describe("login thunk", () => {
    it("starts a session for the demo account", async () => {
        const store = createAppStore({ api: createFakeApi(), persist: false });
        const result = await store.dispatch(login({ email: DEMO_ACCOUNT.email, password: DEMO_ACCOUNT.password }));
        expect(login.fulfilled.match(result)).toBe(true);
        expect(store.getState().auth).toMatchObject({ status: "succeeded", session: { email: DEMO_ACCOUNT.email } });
    });

    it("rejects a wrong password with a message", async () => {
        const store = createAppStore({ api: createFakeApi(), persist: false });
        await store.dispatch(login({ email: DEMO_ACCOUNT.email, password: "wrong" }));
        expect(store.getState().auth).toMatchObject({ status: "failed", session: null, error: "Wrong email or password." });
    });
});

describe("placeOrder thunk", () => {
    it("saves the order to history and clears the cart", async () => {
        const { store } = signedInStore();
        store.dispatch(itemAdded({ product: products[1], quantity: 2 }));
        const result = await store.dispatch(placeOrder(details));
        expect(placeOrder.fulfilled.match(result)).toBe(true);
        const state = store.getState();
        expect(state.orders.list).toHaveLength(1);
        expect(state.orders.list[0].totals.itemCount).toBe(2);
        expect(state.cart.items).toEqual([]);
    });

    it("keeps the cart when the payment is declined", async () => {
        const { store } = signedInStore();
        store.dispatch(itemAdded({ product: products[1], quantity: 1 }));
        await store.dispatch(placeOrder({ ...details, simulateFailure: true }));
        const state = store.getState();
        expect(state.orders).toMatchObject({ status: "failed", error: "The payment was declined." });
        expect(state.cart.items).toHaveLength(1);
    });

    it("refuses to check out without a session", async () => {
        const api = createFakeApi();
        const store = createAppStore({ api, persist: false });
        store.dispatch(itemAdded({ product: products[0], quantity: 1 }));
        await store.dispatch(placeOrder(details));
        expect(store.getState().orders.error).toBe("Sign in to place an order.");
        expect(api.submitOrder).not.toHaveBeenCalled();
    });
});

describe("middleware", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("records tracked actions in the activity slice", () => {
        const store = createAppStore({ api: createFakeApi(), persist: false });
        store.dispatch(itemAdded({ product: products[0], quantity: 2 }));
        expect(store.getState().activity.events[0]).toMatchObject({
            label: "Added to cart",
            detail: `2 × ${products[0].title}`,
        });
    });

    it("saves the cart and preferences and restores them", () => {
        const saved = new Map<string, string>();
        vi.stubGlobal("localStorage", {
            getItem: (key: string) => saved.get(key) ?? null,
            setItem: (key: string, value: string) => { saved.set(key, value); },
            removeItem: (key: string) => { saved.delete(key); },
        });
        const store = createAppStore({ api: createFakeApi() });
        store.dispatch(itemAdded({ product: products[0], quantity: 2 }));
        store.dispatch(sortChanged("rating"));

        const restored = createAppStore({ api: createFakeApi(), persist: false, preloadedState: loadPersistedState() });
        expect(restored.getState().cart.items[0]).toMatchObject({ id: 1, quantity: 2 });
        expect(restored.getState().preferences.sort).toBe("rating");
    });
});