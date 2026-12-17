import { describe, expect, it } from "vitest";
import { MAX_QUANTITY, computeTotals } from "../pricing";
import cartReducer, {
    couponApplied, couponRemoved, initialCartState, itemAdded, itemRemoved, quantityChanged,
} from "../store/cartSlice";
import { placeOrder } from "../store/ordersSlice";
import { details, order, products } from "./fixtures";

const [backpack, ssd] = products;

describe("cart reducer", () => {
    it("adds products and merges repeated adds", () => {
        let state = cartReducer(initialCartState, itemAdded({ product: backpack, quantity: 1 }));
        state = cartReducer(state, itemAdded({ product: backpack, quantity: 2 }));
        state = cartReducer(state, itemAdded({ product: ssd, quantity: 1 }));
        expect(state.items.map((item) => [item.id, item.quantity])).toEqual([[1, 3], [2, 1]]);
    });

    it("caps quantities and drops an item set to zero", () => {
        let state = cartReducer(initialCartState, itemAdded({ product: backpack, quantity: 1 }));
        state = cartReducer(state, quantityChanged({ id: backpack.id, quantity: 50 }));
        expect(state.items[0].quantity).toBe(MAX_QUANTITY);
        state = cartReducer(state, quantityChanged({ id: backpack.id, quantity: 0 }));
        expect(state.items).toEqual([]);
    });

    it("removes an item", () => {
        const filled = cartReducer(initialCartState, itemAdded({ product: ssd, quantity: 1 }));
        expect(cartReducer(filled, itemRemoved(ssd.id)).items).toEqual([]);
    });

    it("accepts known coupons and rejects unknown ones", () => {
        const valid = cartReducer(initialCartState, couponApplied(" save10 "));
        expect(valid).toMatchObject({ coupon: "SAVE10", couponError: null });
        const invalid = cartReducer(valid, couponApplied("FREESTUFF"));
        expect(invalid).toMatchObject({ coupon: "SAVE10", couponError: "FREESTUFF isn't a valid code." });
        expect(cartReducer(invalid, couponRemoved()).coupon).toBeNull();
    });

    it("empties when an order is placed", () => {
        const filled = cartReducer(initialCartState, itemAdded({ product: ssd, quantity: 2 }));
        expect(cartReducer(filled, placeOrder.fulfilled(order, "request-1", details))).toEqual(initialCartState);
    });
});

describe("computeTotals", () => {
    it("applies the discount before tax", () => {
        const items = [{ id: 1, title: "Mug", price: 50, image: "", quantity: 2 }];
        expect(computeTotals(items, "SAVE10")).toEqual({ itemCount: 2, subtotal: 100, discount: 10, tax: 7.2, total: 97.2 });
        expect(computeTotals(items, null).total).toBe(108);
    });
});