import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { MAX_QUANTITY, coupons } from "../pricing";
import type { CartItem, Product } from "../types";
import { placeOrder } from "./ordersSlice";

export interface CartState {
    items: CartItem[];
    coupon: string | null;
    couponError: string | null;
}

export const initialCartState: CartState = { items: [], coupon: null, couponError: null };

const cartSlice = createSlice({
    name: "cart",
    initialState: initialCartState,
    reducers: {
        itemAdded(state, action: PayloadAction<{ product: Product; quantity: number }>) {
            const { product, quantity } = action.payload;
            const existing = state.items.find((item) => item.id === product.id);
            if (existing) {
                existing.quantity = Math.min(MAX_QUANTITY, existing.quantity + quantity);
            } else {
                state.items.push({
                    id: product.id,
                    title: product.title,
                    price: product.price,
                    image: product.image,
                    quantity: Math.min(MAX_QUANTITY, quantity),
                });
            }
        },
        quantityChanged(state, action: PayloadAction<{ id: number; quantity: number }>) {
            const { id, quantity } = action.payload;
            if (quantity <= 0) {
                state.items = state.items.filter((item) => item.id !== id);
                return;
            }
            const item = state.items.find((entry) => entry.id === id);
            if (item) item.quantity = Math.min(MAX_QUANTITY, quantity);
        },
        itemRemoved(state, action: PayloadAction<number>) {
            state.items = state.items.filter((item) => item.id !== action.payload);
        },
        couponApplied(state, action: PayloadAction<string>) {
            const code = action.payload.trim().toUpperCase();
            if (code in coupons) {
                state.coupon = code;
                state.couponError = null;
            } else {
                state.couponError = code ? `${code} isn't a valid code.` : "Enter a coupon code.";
            }
        },
        couponRemoved(state) {
            state.coupon = null;
            state.couponError = null;
        },
        cartCleared() {
            return initialCartState;
        },
    },
    extraReducers: (builder) => {
        builder.addCase(placeOrder.fulfilled, () => initialCartState);
    },
});

export const { itemAdded, quantityChanged, itemRemoved, couponApplied, couponRemoved, cartCleared } = cartSlice.actions;
export default cartSlice.reducer;