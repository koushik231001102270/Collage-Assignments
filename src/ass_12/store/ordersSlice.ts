import { createSlice } from "@reduxjs/toolkit";
import { errorMessage } from "../api";
import { computeTotals } from "../pricing";
import type { CheckoutDetails, Order, RequestStatus } from "../types";
import { createAppAsyncThunk } from "./typed";

export interface OrdersState {
    list: Order[];
    status: RequestStatus;
    error: string | null;
}

export const initialOrdersState: OrdersState = { list: [], status: "idle", error: null };

export const placeOrder = createAppAsyncThunk(
    "orders/place",
    async (details: CheckoutDetails, { getState, extra, rejectWithValue }) => {
        const { cart, auth } = getState();
        if (!auth.session) return rejectWithValue("Sign in to place an order.");
        if (cart.items.length === 0) return rejectWithValue("Your cart is empty.");
        try {
            return await extra.api.submitOrder({
                ...details,
                items: cart.items,
                totals: computeTotals(cart.items, cart.coupon),
                coupon: cart.coupon,
            });
        } catch (error) {
            return rejectWithValue(errorMessage(error));
        }
    },
);

const ordersSlice = createSlice({
    name: "orders",
    initialState: initialOrdersState,
    reducers: {
        checkoutReset(state) {
            state.status = "idle";
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(placeOrder.pending, (state) => {
                state.status = "loading";
                state.error = null;
            })
            .addCase(placeOrder.fulfilled, (state, action) => {
                state.status = "succeeded";
                state.list.unshift(action.payload);
            })
            .addCase(placeOrder.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.payload ?? "Couldn't place the order.";
            });
    },
});

export const { checkoutReset } = ordersSlice.actions;
export default ordersSlice.reducer;