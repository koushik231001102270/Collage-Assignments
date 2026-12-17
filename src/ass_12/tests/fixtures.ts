import { vi } from "vitest";
import { DEMO_ACCOUNT } from "../api";
import type { CheckoutDetails, Credentials, Order, OrderRequest, Product, Session } from "../types";

export const products: Product[] = [
    { id: 1, title: "Laptop backpack", price: 109.95, description: "Fits 15-inch laptops.", category: "men's clothing", image: "", rating: { rate: 3.9, count: 120 } },
    { id: 2, title: "Portable SSD 1TB", price: 64, description: "USB-C solid state drive.", category: "electronics", image: "", rating: { rate: 4.8, count: 400 } },
    { id: 3, title: "27-inch monitor", price: 999.99, description: "4K display.", category: "electronics", image: "", rating: { rate: 2.2, count: 140 } },
];

export const session: Session = {
    name: DEMO_ACCOUNT.name,
    email: DEMO_ACCOUNT.email,
    token: "test-token",
    expiresAt: Date.now() + 60 * 60 * 1000,
};

export const details: CheckoutDetails = {
    shipping: { name: "Demo Shopper", address: "12 Park Street", city: "Kolkata", postcode: "700016" },
    payment: "UPI",
    simulateFailure: false,
};

export const order: Order = {
    id: "ORD-TEST01",
    createdAt: "2026-12-17T10:00:00.000Z",
    items: [],
    totals: { itemCount: 0, subtotal: 0, discount: 0, tax: 0, total: 0 },
    coupon: null,
    shipping: details.shipping,
    payment: details.payment,
};

export function createFakeApi() {
    return {
        getProducts: vi.fn(() => Promise.resolve(products)),
        getProduct: vi.fn((id: number) => {
            const product = products.find((item) => item.id === id);
            return product ? Promise.resolve(product) : Promise.reject(new Error("That product doesn't exist."));
        }),
        login: vi.fn((credentials: Credentials) =>
            credentials.email === DEMO_ACCOUNT.email && credentials.password === DEMO_ACCOUNT.password
                ? Promise.resolve(session)
                : Promise.reject(new Error("Wrong email or password."))),
        submitOrder: vi.fn((request: OrderRequest) =>
            request.simulateFailure
                ? Promise.reject(new Error("The payment was declined."))
                : Promise.resolve({ ...order, items: request.items, totals: request.totals, coupon: request.coupon })),
    };
}