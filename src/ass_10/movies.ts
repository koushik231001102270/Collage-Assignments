import { MAX_PAGES, PAGE_SIZE } from "./omdb";
import type { MediaType, MovieSummary } from "./omdb";

export const DEBOUNCE_MS = 400;

const SEARCH_STORAGE = "ass10-search";
const FAVORITES_STORAGE = "ass10-favorites";
const THIS_YEAR = new Date().getFullYear();

export const YEARS = Array.from({ length: THIS_YEAR - 1899 }, (_, index) => String(THIS_YEAR - index));

// ---------- search ----------

export interface SavedSearch {
    query: string;
    type: MediaType;
    year: string;
    page: number;
}

export function normalizeQuery(value: string) {
    return value.trim().replace(/\s+/g, " ");
}

export function loadSearch(): SavedSearch {
    const fallback: SavedSearch = { query: "", type: "all", year: "", page: 1 };
    try {
        const raw = sessionStorage.getItem(SEARCH_STORAGE);
        return raw ? { ...fallback, ...(JSON.parse(raw) as Partial<SavedSearch>) } : fallback;
    } catch {
        return fallback;
    }
}

export function saveSearch(search: SavedSearch) {
    try {
        sessionStorage.setItem(SEARCH_STORAGE, JSON.stringify(search));
    } catch {
        // storage unavailable
    }
}

export function pageCount(total: number) {
    return Math.min(MAX_PAGES, Math.max(1, Math.ceil(total / PAGE_SIZE)));
}

// First page, the pages around the current one, and the last page.
export function pageItems(page: number, pages: number): (number | "gap")[] {
    if (pages <= 7) return Array.from({ length: pages }, (_, index) => index + 1);
    const items: (number | "gap")[] = [1];
    const start = Math.max(2, page - 1);
    const end = Math.min(pages - 1, page + 1);
    if (start > 2) items.push("gap");
    for (let number = start; number <= end; number += 1) items.push(number);
    if (end < pages - 1) items.push("gap");
    items.push(pages);
    return items;
}

// ---------- favorites ----------

export type FavoriteSort = "recent" | "title" | "year";

export interface Favorite extends MovieSummary {
    addedAt: number;
}

export function loadFavorites(): Favorite[] {
    try {
        const raw = localStorage.getItem(FAVORITES_STORAGE);
        const list: unknown = raw ? JSON.parse(raw) : [];
        return Array.isArray(list) ? list.filter((item: Favorite) => item && typeof item.imdbID === "string") : [];
    } catch {
        return [];
    }
}

export function saveFavorites(list: Favorite[]) {
    try {
        localStorage.setItem(FAVORITES_STORAGE, JSON.stringify(list));
    } catch {
        // storage unavailable
    }
}

export function toggleFavorite(list: Favorite[], movie: MovieSummary): Favorite[] {
    if (list.some((item) => item.imdbID === movie.imdbID)) {
        return list.filter((item) => item.imdbID !== movie.imdbID);
    }
    const { imdbID, Title, Year, Type, Poster } = movie;
    return [{ imdbID, Title, Year, Type, Poster, addedAt: Date.now() }, ...list];
}

export function sortFavorites(list: Favorite[], sort: FavoriteSort) {
    const copy = [...list];
    if (sort === "title") return copy.sort((a, b) => a.Title.localeCompare(b.Title));
    if (sort === "year") return copy.sort((a, b) => (parseInt(b.Year, 10) || 0) - (parseInt(a.Year, 10) || 0));
    return copy.sort((a, b) => b.addedAt - a.addedAt);
}

// ---------- display ----------

export function present(value: string | undefined) {
    return value && value !== "N/A" ? value : "";
}

export function posterUrl(poster: string) {
    return present(poster) ? poster.replace(/^http:/, "https:") : "";
}

export function formatType(type: string) {
    return type ? type.charAt(0).toUpperCase() + type.slice(1) : "";
}

export function initials(title: string) {
    const letters = title.split(/\s+/).map((word) => word.match(/[A-Za-z0-9]/)?.[0] ?? "").filter(Boolean);
    return letters.slice(0, 2).join("").toUpperCase() || "?";
}

const ratingSources: Record<string, string> = {
    "Internet Movie Database": "IMDb",
    "Rotten Tomatoes": "Rotten Tomatoes",
    Metacritic: "Metacritic",
};

export function ratingLabel(source: string) {
    return ratingSources[source] ?? source;
}

// "7.8/10", "70/100" and "85%" all become a number out of 100.
export function ratingPercent(value: string): number | null {
    const fraction = value.match(/^([\d.]+)\s*\/\s*([\d.]+)$/);
    if (fraction && Number(fraction[2]) > 0) return Math.min(100, (Number(fraction[1]) / Number(fraction[2])) * 100);
    const percent = value.match(/^([\d.]+)%$/);
    if (percent) return Math.min(100, Number(percent[1]));
    return null;
}