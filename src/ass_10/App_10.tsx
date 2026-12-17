import { useEffect, useState } from "react"
import { Container } from "../components/Container"
import { Section } from "../components/Section"
import { Footer } from "./components/Footer"
import { Header } from "./components/Header"
import { NavBar } from "./components/NavBar"
import { Notice } from "./components/Notice"
import { DEBOUNCE_MS, loadFavorites, loadSearch, normalizeQuery, saveFavorites, saveSearch, toggleFavorite } from "./movies"
import type { Favorite } from "./movies"
import { getApiKey, storeApiKey } from "./omdb"
import type { MediaType, MovieSummary } from "./omdb"
import { DetailsPage } from "./pages/DetailsPage"
import { FavoritesPage } from "./pages/FavoritesPage"
import { SearchPage } from "./pages/SearchPage"
import { matchRoute, navigate, usePath } from "./router"
import { placeholderCss } from "./ui"
import { useDebouncedValue } from "./useDebouncedValue"
import { useMovieDetails, useMovieSearch } from "./useOmdb"

function App_10() {
    const path = usePath()
    const route = matchRoute(path)
    const [restored] = useState(loadSearch)
    const [apiKey, setApiKey] = useState(getApiKey)
    const [input, setInput] = useState(restored.query)
    const [type, setType] = useState<MediaType>(restored.type)
    const [year, setYear] = useState(restored.year)
    const [query, flushQuery] = useDebouncedValue(normalizeQuery(input), DEBOUNCE_MS)
    const [favorites, setFavorites] = useState<Favorite[]>(loadFavorites)

    // The page belongs to one query + filters; a new search starts again at page 1.
    const filtersKey = `${query.toLowerCase()}|${type}|${year}`
    const [paging, setPaging] = useState({ key: filtersKey, page: restored.page })
    const page = paging.key === filtersKey ? paging.page : 1

    const search = useMovieSearch({ query, type, year, page }, apiKey)
    const details = useMovieDetails(route.name === "movie" ? route.id : "", apiKey)

    useEffect(() => {
        saveSearch({ query, type, year, page })
    }, [query, type, year, page])

    useEffect(() => {
        saveFavorites(favorites)
    }, [favorites])

    const changePage = (next: number) => {
        setPaging({ key: filtersKey, page: next })
        window.scrollTo(0, 0)
    }

    const handleToggleFavorite = (movie: MovieSummary) => {
        setFavorites((current) => toggleFavorite(current, movie))
    }

    const saveKey = (key: string) => {
        storeApiKey(key)
        setApiKey(key)
        search.retry()
        details.retry()
    }

    const activeTab =
        route.name === "favorites" || (route.name === "movie" && route.from === "favorites") ? "favorites" :
            route.name === "notfound" ? "" : "search"

    const renderPage = () => {
        switch (route.name) {
            case "search":
                return (
                    <SearchPage
                        input={input}
                        query={query}
                        typing={normalizeQuery(input) !== query}
                        type={type}
                        year={year}
                        page={page}
                        view={search.view}
                        hasKey={apiKey !== ""}
                        favorites={favorites}
                        onInputChange={setInput}
                        onSubmit={flushQuery}
                        onTypeChange={setType}
                        onYearChange={setYear}
                        onPageChange={changePage}
                        onToggleFavorite={handleToggleFavorite}
                        onRetry={search.retry}
                        onSaveKey={saveKey}
                    />
                )
            case "movie":
                return (
                    <DetailsPage
                        key={route.id}
                        view={details.view}
                        from={route.from}
                        hasKey={apiKey !== ""}
                        saved={favorites.some((movie) => movie.imdbID === route.id)}
                        onToggleFavorite={handleToggleFavorite}
                        onRetry={details.retry}
                        onSaveKey={saveKey}
                    />
                )
            case "favorites":
                return <FavoritesPage favorites={favorites} onToggleFavorite={handleToggleFavorite} />
            default:
                return <Notice message="Page not found" actionLabel="Search titles" onAction={() => navigate("/")} />
        }
    }

    return (
        <Container>
            <style>{placeholderCss}</style>
            <Header
                title="Movie Search"
                subtitle="Search OMDb with debounced, cached requests and keep your favorites."
                backHref="../../index.html"
            />
            <Section style={{ gap: 32 }}>
                <NavBar active={activeTab} favoriteCount={favorites.length} />
                {renderPage()}
            </Section>
            <Footer year={2026} author="Koushik" />
        </Container>
    )
}

export default App_10