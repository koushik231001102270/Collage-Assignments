export type MediaType = "all" | "movie" | "series" | "episode";
export type ErrorKind = "key" | "limit" | "query" | "network" | "other";

export interface MovieSummary {
    imdbID: string;
    Title: string;
    Year: string;
    Type: string;
    Poster: string;
}

export interface Rating {
    Source: string;
    Value: string;
}

export interface MovieDetails extends MovieSummary {
    Rated: string;
    Released: string;
    Runtime: string;
    Genre: string;
    Director: string;
    Writer: string;
    Actors: string;
    Plot: string;
    Language: string;
    Country: string;
    Awards: string;
    Ratings?: Rating[];
    Metascore: string;
    imdbRating: string;
    imdbVotes: string;
    BoxOffice?: string;
    totalSeasons?: string;
}

export interface SearchParams {
    query: string;
    type: MediaType;
    year: string;
    page: number;
}

export interface SearchResult {
    movies: MovieSummary[];
    total: number;
}

// Every result says whether it came from the cache and how long the request took.
export interface Loaded<T> {
    data: T;
    fromCache: boolean;
    ms: number;
}

interface OmdbBody {
    Response?: string;
    Error?: string;
}

export const PAGE_SIZE = 10;
export const MAX_PAGES = 100;
export const MIN_QUERY_LENGTH = 3;

const BASE_URL = "https://www.omdbapi.com/";
const KEY_STORAGE = "ass10-omdb-key";

export class OmdbError extends Error {
    kind: ErrorKind;

    constructor(message: string, kind: ErrorKind) {
        super(message);
        this.name = "OmdbError";
        this.kind = kind;
    }
}

export function toOmdbError(error: unknown) {
    if (error instanceof OmdbError) return error;
    return new OmdbError(error instanceof Error ? error.message : "Something went wrong.", "other");
}

function errorFromOmdb(message = "OMDb returned an error.") {
    if (/no api key/i.test(message)) return new OmdbError("Add an OMDb API key to start searching.", "key");
    if (/api key/i.test(message)) return new OmdbError("OMDb didn't accept this API key. Check it and save it again.", "key");
    if (/limit/i.test(message)) return new OmdbError("This key has used up today's OMDb requests. Try again tomorrow.", "limit");
    if (/too many results/i.test(message)) return new OmdbError("Too many matches. Type a little more of the title.", "query");
    return new OmdbError(message, "other");
}

// ---------- API key ----------

const envKey = String(import.meta.env.VITE_OMDB_API_KEY ?? "").trim();

export function getApiKey() {
    try {
        return localStorage.getItem(KEY_STORAGE)?.trim() || envKey;
    } catch {
        return envKey;
    }
}

export function storeApiKey(key: string) {
    try {
        localStorage.setItem(KEY_STORAGE, key.trim());
    } catch {
        // storage unavailable
    }
}

// ---------- cache ----------

const CACHE_TTL = 10 * 60 * 1000;
const CACHE_LIMIT = 100;
const cache = new Map<string, { savedAt: number; data: unknown }>();

export function peekCache<T>(key: string): T | undefined {
    const entry = cache.get(key);
    if (!entry) return undefined;
    if (Date.now() - entry.savedAt > CACHE_TTL) {
        cache.delete(key);
        return undefined;
    }
    return entry.data as T;
}

function remember(key: string, data: unknown) {
    cache.delete(key);
    cache.set(key, { savedAt: Date.now(), data });
    if (cache.size > CACHE_LIMIT) {
        const oldest = cache.keys().next().value;
        if (oldest !== undefined) cache.delete(oldest);
    }
}

export function searchKey({ query, type, year, page }: SearchParams) {
    return `search|${query.toLowerCase()}|${type}|${year}|${page}`;
}

export function movieKey(id: string) {
    return `movie|${id}`;
}

// ---------- requests ----------

async function call<T extends OmdbBody>(params: Record<string, string>, apiKey: string, signal: AbortSignal): Promise<T> {
    if (!apiKey) throw new OmdbError("Add an OMDb API key to start searching.", "key");
    const url = `${BASE_URL}?${new URLSearchParams({ ...params, apikey: apiKey })}`;

    let response: Response;
    try {
        response = await fetch(url, { signal });
    } catch (error) {
        if (signal.aborted) throw error;
        throw new OmdbError("Can't reach OMDb. Check your internet connection.", "network");
    }

    try {
        return (await response.json()) as T;
    } catch {
        throw new OmdbError(`OMDb replied ${response.status} without any data.`, "other");
    }
}

function uniqueById(movies: MovieSummary[]) {
    const seen = new Set<string>();
    return movies.filter((movie) => !seen.has(movie.imdbID) && seen.add(movie.imdbID));
}

export async function searchMovies(params: SearchParams, apiKey: string, signal: AbortSignal): Promise<Loaded<SearchResult>> {
    const key = searchKey(params);
    const cached = peekCache<SearchResult>(key);
    if (cached) return { data: cached, fromCache: true, ms: 0 };

    const query: Record<string, string> = { s: params.query, page: String(params.page) };
    if (params.type !== "all") query.type = params.type;
    if (params.year) query.y = params.year;

    const started = performance.now();
    const body = await call<OmdbBody & { Search?: MovieSummary[]; totalResults?: string }>(query, apiKey, signal);

    let data: SearchResult;
    if (body.Response === "True") {
        data = { movies: uniqueById(body.Search ?? []), total: Number(body.totalResults) || 0 };
    } else if (/not found/i.test(body.Error ?? "")) {
        data = { movies: [], total: 0 };
    } else {
        throw errorFromOmdb(body.Error);
    }

    remember(key, data);
    return { data, fromCache: false, ms: Math.round(performance.now() - started) };
}

export async function getMovie(id: string, apiKey: string, signal: AbortSignal): Promise<Loaded<MovieDetails>> {
    const key = movieKey(id);
    const cached = peekCache<MovieDetails>(key);
    if (cached) return { data: cached, fromCache: true, ms: 0 };

    const started = performance.now();
    const body = await call<OmdbBody & MovieDetails>({ i: id, plot: "full" }, apiKey, signal);
    if (body.Response !== "True") throw errorFromOmdb(body.Error);

    remember(key, body);
    return { data: body, fromCache: false, ms: Math.round(performance.now() - started) };
}