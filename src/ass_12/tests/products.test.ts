import { describe, expect, it } from "vitest";
import { itemAdded } from "../store/cartSlice";
import { categoryChanged, minRatingChanged, searchChanged, sortChanged } from "../store/preferencesSlice";
import { fetchProductById, fetchProducts } from "../store/productsSlice";
import { selectCategories, selectFilteredProducts, selectProductById } from "../store/selectors";
import { createAppStore } from "../store/store";
import { createFakeApi, products } from "./fixtures";

function setup() {
    const api = createFakeApi();
    const store = createAppStore({ api, persist: false });
    return { api, store };
}

describe("fetchProducts thunk", () => {
    it("moves from loading to succeeded and normalizes the products", async () => {
        const { store } = setup();
        const request = store.dispatch(fetchProducts());
        expect(store.getState().products.status).toBe("loading");
        await request;
        const state = store.getState();
        expect(state.products.status).toBe("succeeded");
        expect(state.products.ids).toEqual([1, 2, 3]);
        expect(selectProductById(state, 2)?.title).toBe(products[1].title);
    });

    it("records the error when the request fails", async () => {
        const { api, store } = setup();
        api.getProducts.mockRejectedValueOnce(new Error("Network down"));
        await store.dispatch(fetchProducts());
        expect(store.getState().products).toMatchObject({ status: "failed", error: "Network down" });
    });

    it("does not start a second request while one is running", async () => {
        const { api, store } = setup();
        const first = store.dispatch(fetchProducts());
        void store.dispatch(fetchProducts());
        await first;
        expect(api.getProducts).toHaveBeenCalledTimes(1);
    });

    it("fetches a single product only when it is missing", async () => {
        const { api, store } = setup();
        await store.dispatch(fetchProductById(3));
        await store.dispatch(fetchProductById(3));
        expect(api.getProduct).toHaveBeenCalledTimes(1);
        expect(selectProductById(store.getState(), 3)?.price).toBe(999.99);
    });
});

describe("memoized selectors", () => {
    it("filters by category and rating, searches and sorts", async () => {
        const { store } = setup();
        await store.dispatch(fetchProducts());
        store.dispatch(categoryChanged("electronics"));
        store.dispatch(sortChanged("price-desc"));
        expect(selectFilteredProducts(store.getState()).map((product) => product.id)).toEqual([3, 2]);
        store.dispatch(minRatingChanged(4));
        expect(selectFilteredProducts(store.getState()).map((product) => product.id)).toEqual([2]);
        store.dispatch(searchChanged("monitor"));
        expect(selectFilteredProducts(store.getState())).toEqual([]);
    });

    it("lists each category once", async () => {
        const { store } = setup();
        await store.dispatch(fetchProducts());
        expect(selectCategories(store.getState())).toEqual(["electronics", "men's clothing"]);
    });

    it("reuses the previous result until its inputs change", async () => {
        const { store } = setup();
        await store.dispatch(fetchProducts());
        const before = selectFilteredProducts(store.getState());
        store.dispatch(itemAdded({ product: products[0], quantity: 1 }));
        expect(selectFilteredProducts(store.getState())).toBe(before);
        store.dispatch(sortChanged("rating"));
        expect(selectFilteredProducts(store.getState())).not.toBe(before);
    });
});