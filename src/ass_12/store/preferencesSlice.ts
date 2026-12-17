import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { MinRating, SortKey } from "../types";

export interface PreferencesState {
    search: string;
    category: string;
    sort: SortKey;
    minRating: MinRating;
}

export const initialPreferencesState: PreferencesState = {
    search: "",
    category: "all",
    sort: "featured",
    minRating: 0,
};

const preferencesSlice = createSlice({
    name: "preferences",
    initialState: initialPreferencesState,
    reducers: {
        searchChanged(state, action: PayloadAction<string>) {
            state.search = action.payload;
        },
        categoryChanged(state, action: PayloadAction<string>) {
            state.category = action.payload;
        },
        sortChanged(state, action: PayloadAction<SortKey>) {
            state.sort = action.payload;
        },
        minRatingChanged(state, action: PayloadAction<MinRating>) {
            state.minRating = action.payload;
        },
        filtersReset(state) {
            return { ...initialPreferencesState, sort: state.sort };
        },
    },
});

export const { searchChanged, categoryChanged, sortChanged, minRatingChanged, filtersReset } = preferencesSlice.actions;
export default preferencesSlice.reducer;