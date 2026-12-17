import type { Credentials, Order, OrderRequest, Product, Session } from "./types";

export interface Api {
    getProducts: () => Promise<Product[]>;
    getProduct: (id: number) => Promise<Product>;
    login: (credentials: Credentials) => Promise<Session>;
    submitOrder: (request: OrderRequest) => Promise<Order>;
}

const BASE_URL = "https://fakestoreapi.com";

export const DEMO_ACCOUNT = { name: "Demo Shopper", email: "demo@shop.test", password: "redux123" };

export function errorMessage(error: unknown) {
    return error instanceof Error ? error.message : "Something went wrong.";
}

function wait(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function getJson<T>(path: string): Promise<T> {
    let response: Response;
    try {
        response = await fetch(BASE_URL + path);
    } catch {
        throw new Error("Can't reach the Fake Store API. Check your internet connection.");
    }
    if (!response.ok) throw new Error(`The Fake Store API replied ${response.status}.`);
    const text = await response.text();
    if (!text || text === "null") throw new Error("That product doesn't exist.");
    return JSON.parse(text) as T;
}

export const fakeStoreApi: Api = {
    getProducts: () => getJson<Product[]>("/products"),
    getProduct: (id) => getJson<Product>(`/products/${id}`),

    async login({ email, password }) {
        await wait(700);
        if (email.trim().toLowerCase() !== DEMO_ACCOUNT.email || password !== DEMO_ACCOUNT.password) {
            throw new Error("Wrong email or password.");
        }
        return {
            name: DEMO_ACCOUNT.name,
            email: DEMO_ACCOUNT.email,
            token: crypto.randomUUID(),
            expiresAt: Date.now() + 60 * 60 * 1000,
        };
    },

    async submitOrder({ items, totals, coupon, shipping, payment, simulateFailure }) {
        await wait(900);
        if (simulateFailure) throw new Error("The payment was declined, so nothing was charged. Try again.");
        return {
            id: "ORD-" + Date.now().toString(36).toUpperCase().slice(-6),
            createdAt: new Date().toISOString(),
            items,
            totals,
            coupon,
            shipping,
            payment,
        };
    },
};