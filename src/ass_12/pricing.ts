import type { CartItem, Totals } from "./types";

export const TAX_RATE = 0.08;
export const MAX_QUANTITY = 10;
export const coupons: Record<string, number> = { SAVE10: 0.1, WELCOME20: 0.2 };

function round(value: number) {
    return Math.round(value * 100) / 100;
}

export function computeTotals(items: CartItem[], coupon: string | null): Totals {
    const subtotal = round(items.reduce((sum, item) => sum + item.price * item.quantity, 0));
    const discount = round(subtotal * (coupon ? coupons[coupon] ?? 0 : 0));
    const tax = round((subtotal - discount) * TAX_RATE);
    return {
        itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
        subtotal,
        discount,
        tax,
        total: round(subtotal - discount + tax),
    };
}

export function formatMoney(value: number) {
    return value.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export function formatCategory(category: string) {
    return category.charAt(0).toUpperCase() + category.slice(1);
}

export function formatDateTime(value: string) {
    return new Date(value).toLocaleString("en-GB", {
        day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
    });
}