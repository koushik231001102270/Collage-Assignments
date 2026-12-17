import { createSelector } from "@reduxjs/toolkit";
import { computeTotals } from "../pricing";
import { productsAdapter } from "./productsSlice";
import type { RootState } from "./store";

export const {
    selectAll: selectAllProducts,
    selectById: selectProductById,
} = productsAdapter.getSelectors((state: RootState) => state.products);

const selectPreferences = (state: RootState) => state.preferences;
const selectCoupon = (state: RootState) => state.cart.coupon;
export const selectCartItems = (state: RootState) => state.cart.items;
export const selectOrders = (state: RootState) => state.orders.list;

export const selectOrderById = (state: RootState, id: string) =>
    state.orders.list.find((order) => order.id === id);

export const selectCategories = createSelector([selectAllProducts], (products) =>
    [...new Set(products.map((product) => product.category))].sort());

export const selectFilteredProducts = createSelector(
    [selectAllProducts, selectPreferences],
    (products, { search, category, sort, minRating }) => {
        const query = search.trim().toLowerCase();
        const list = products.filter((product) =>
            (category === "all" || product.category === category)
            && product.rating.rate >= minRating
            && (!query || `${product.title} ${product.description}`.toLowerCase().includes(query)));
        if (sort === "price-asc") return list.sort((a, b) => a.price - b.price);
        if (sort === "price-desc") return list.sort((a, b) => b.price - a.price);
        if (sort === "rating") return list.sort((a, b) => b.rating.rate - a.rating.rate);
        return list;
    },
);

export const selectCartTotals = createSelector([selectCartItems, selectCoupon], computeTotals);

export const selectCartCount = createSelector([selectCartItems], (items) =>
    items.reduce((sum, item) => sum + item.quantity, 0));