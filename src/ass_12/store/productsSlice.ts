import { createEntityAdapter, createSlice } from "@reduxjs/toolkit";
import { errorMessage } from "../api";
import type { Product, RequestStatus } from "../types";
import { createAppAsyncThunk } from "./typed";

interface ProductsMeta {
    status: RequestStatus;
    error: string | null;
    detailStatus: RequestStatus;
    detailError: string | null;
}

export const productsAdapter = createEntityAdapter<Product>();

export const initialProductsState = productsAdapter.getInitialState<ProductsMeta>({
    status: "idle",
    error: null,
    detailStatus: "idle",
    detailError: null,
});

export const fetchProducts = createAppAsyncThunk(
    "products/fetchAll",
    async (_: void, { extra, rejectWithValue }) => {
        try {
            return await extra.api.getProducts();
        } catch (error) {
            return rejectWithValue(errorMessage(error));
        }
    },
    { condition: (_, { getState }) => getState().products.status !== "loading" },
);

export const fetchProductById = createAppAsyncThunk(
    "products/fetchOne",
    async (id: number, { extra, rejectWithValue }) => {
        try {
            return await extra.api.getProduct(id);
        } catch (error) {
            return rejectWithValue(errorMessage(error));
        }
    },
    { condition: (id, { getState }) => !getState().products.entities[id] },
);

const productsSlice = createSlice({
    name: "products",
    initialState: initialProductsState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchProducts.pending, (state) => {
                state.status = "loading";
                state.error = null;
            })
            .addCase(fetchProducts.fulfilled, (state, action) => {
                state.status = "succeeded";
                productsAdapter.setAll(state, action.payload);
            })
            .addCase(fetchProducts.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.payload ?? action.error.message ?? "Couldn't load products.";
            })
            .addCase(fetchProductById.pending, (state) => {
                state.detailStatus = "loading";
                state.detailError = null;
            })
            .addCase(fetchProductById.fulfilled, (state, action) => {
                state.detailStatus = "succeeded";
                productsAdapter.upsertOne(state, action.payload);
            })
            .addCase(fetchProductById.rejected, (state, action) => {
                state.detailStatus = "failed";
                state.detailError = action.payload ?? action.error.message ?? "Couldn't load this product.";
            });
    },
});

export default productsSlice.reducer;