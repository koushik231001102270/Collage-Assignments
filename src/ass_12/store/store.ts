import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { fakeStoreApi } from "../api";
import type { Api } from "../api";
import activity from "./activitySlice";
import auth from "./authSlice";
import cart from "./cartSlice";
import { analyticsMiddleware, loggerMiddleware } from "./middleware";
import orders from "./ordersSlice";
import { createPersistenceMiddleware } from "./persistence";
import preferences from "./preferencesSlice";
import products from "./productsSlice";

export const rootReducer = combineReducers({ products, cart, auth, orders, preferences, activity });

export type RootState = ReturnType<typeof rootReducer>;

interface StoreOptions {
    api?: Api;
    preloadedState?: Partial<RootState>;
    persist?: boolean;
}

export function createAppStore({ api = fakeStoreApi, preloadedState, persist = true }: StoreOptions = {}) {
    return configureStore({
        reducer: rootReducer,
        preloadedState,
        middleware: (getDefaultMiddleware) =>
            getDefaultMiddleware({ thunk: { extraArgument: { api } } })
                .prepend(createPersistenceMiddleware(persist))
                .concat(analyticsMiddleware, loggerMiddleware),
    });
}

export type AppStore = ReturnType<typeof createAppStore>;
export type AppDispatch = AppStore["dispatch"];