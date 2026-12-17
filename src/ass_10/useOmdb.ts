import { useCallback, useEffect, useState } from "react";
import { MIN_QUERY_LENGTH, getMovie, movieKey, peekCache, searchKey, searchMovies, toOmdbError } from "./omdb";
import type { Loaded, MediaType, OmdbError, SearchParams } from "./omdb";

export type RequestView<T> =
    | { status: "idle" }
    | { status: "loading"; previous: Loaded<T> | null }
    | { status: "success"; result: Loaded<T> }
    | { status: "error"; error: OmdbError };

type Settled<T> =
    | { key: string; ok: true; result: Loaded<T> }
    | { key: string; ok: false; error: OmdbError };

// Reads the cache first, cancels the previous request when the key changes, and never lets an old answer win.
function useOmdbRequest<T>(cacheKey: string, load: (signal: AbortSignal) => Promise<Loaded<T>>) {
    const [attempt, setAttempt] = useState(0);
    const [settled, setSettled] = useState<Settled<T> | null>(null);
    const requestKey = cacheKey ? `${cacheKey}#${attempt}` : "";

    useEffect(() => {
        if (!requestKey || peekCache(cacheKey) !== undefined) return;
        const controller = new AbortController();
        load(controller.signal)
            .then((result) => setSettled({ key: requestKey, ok: true, result }))
            .catch((error: unknown) => {
                if (!controller.signal.aborted) setSettled({ key: requestKey, ok: false, error: toOmdbError(error) });
            });
        return () => controller.abort();
    }, [cacheKey, requestKey, load]);

    const retry = useCallback(() => setAttempt((count) => count + 1), []);

    const cached = cacheKey ? peekCache<T>(cacheKey) : undefined;
    let view: RequestView<T>;
    if (!requestKey) {
        view = { status: "idle" };
    } else if (settled?.key === requestKey) {
        view = settled.ok ? { status: "success", result: settled.result } : { status: "error", error: settled.error };
    } else if (cached !== undefined) {
        view = { status: "success", result: { data: cached, fromCache: true, ms: 0 } };
    } else {
        view = { status: "loading", previous: settled?.ok ? settled.result : null };
    }

    return { view, retry };
}

export function useMovieSearch(params: SearchParams, apiKey: string) {
    const { query, type, year, page } = params;
    const ready = apiKey !== "" && query.length >= MIN_QUERY_LENGTH;
    const cacheKey = ready ? searchKey({ query, type, year, page }) : "";
    const load = useCallback(
        (signal: AbortSignal) => searchMovies({ query, type: type as MediaType, year, page }, apiKey, signal),
        [query, type, year, page, apiKey],
    );
    return useOmdbRequest(cacheKey, load);
}

export function useMovieDetails(id: string, apiKey: string) {
    const cacheKey = id && apiKey ? movieKey(id) : "";
    const load = useCallback((signal: AbortSignal) => getMovie(id, apiKey, signal), [id, apiKey]);
    return useOmdbRequest(cacheKey, load);
}