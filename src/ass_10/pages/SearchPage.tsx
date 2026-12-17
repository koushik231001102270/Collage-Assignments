import React from "react";
import { Title } from "../../components/Title";
import { ApiKeyForm } from "../components/ApiKeyForm";
import { MovieCard } from "../components/MovieCard";
import { Notice } from "../components/Notice";
import { Pagination } from "../components/Pagination";
import { SearchBar } from "../components/SearchBar";
import { pageCount } from "../movies";
import type { Favorite } from "../movies";
import { MAX_PAGES, PAGE_SIZE } from "../omdb";
import type { MediaType, MovieSummary, SearchResult } from "../omdb";
import { backLink, block, hint, stack } from "../ui";
import type { RequestView } from "../useOmdb";

interface SearchPageProps {
  input: string;
  query: string;
  typing: boolean;
  type: MediaType;
  year: string;
  page: number;
  view: RequestView<SearchResult>;
  hasKey: boolean;
  favorites: Favorite[];
  onInputChange: (value: string) => void;
  onSubmit: () => void;
  onTypeChange: (type: MediaType) => void;
  onYearChange: (year: string) => void;
  onPageChange: (page: number) => void;
  onToggleFavorite: (movie: MovieSummary) => void;
  onRetry: () => void;
  onSaveKey: (key: string) => void;
}

export const SearchPage: React.FC<SearchPageProps> = ({
  input, query, typing, type, year, page, view, hasKey, favorites,
  onInputChange, onSubmit, onTypeChange, onYearChange, onPageChange, onToggleFavorite, onRetry, onSaveKey,
}) => {
  const savedIds = new Set(favorites.map((movie) => movie.imdbID));

  const renderIdle = () => {
    if (favorites.length === 0) return <Notice message="Search OMDb for a movie, series or episode" />;
    const recent = favorites.slice(0, 5);
    return (
      <div style={block}>
        <Title>Pick from favorites</Title>
        <div style={stack}>
          {recent.map((movie, index) => (
            <MovieCard
              key={movie.imdbID}
              href={`#/movie/${movie.imdbID}`}
              title={movie.Title}
              year={movie.Year}
              type={movie.Type}
              poster={movie.Poster}
              saved
              index={index}
              total={recent.length}
              onToggleSaved={() => onToggleFavorite(movie)}
            />
          ))}
        </div>
        {favorites.length > recent.length && (
          <a href="#/favorites" className="text-underline" style={backLink}>All {favorites.length} favorites</a>
        )}
      </div>
    );
  };

  const renderResults = () => {
    if (!hasKey) return <ApiKeyForm onSave={onSaveKey} />;
    if (view.status === "idle") return renderIdle();
    if (view.status === "error") {
      if (view.error.kind === "key") return <ApiKeyForm error={view.error.message} onSave={onSaveKey} />;
      if (view.error.kind === "query") return <Notice message={view.error.message} />;
      return <Notice message="Search failed" detail={view.error.message} actionLabel="Retry" onAction={onRetry} />;
    }

    const loading = view.status === "loading";
    const result = view.status === "success" ? view.result : view.previous;
    if (!result) return <Notice message="Searching…" />;

    const { movies, total } = result.data;
    if (movies.length === 0) {
      if (loading) return <Notice message="Searching…" />;
      if (page > 1) return <Notice message={`Page ${page} has no results`} actionLabel="First page" onAction={() => onPageChange(1)} />;
      return <Notice message={`No titles match “${query}”`} />;
    }

    const pages = pageCount(total);
    const source = loading ? "Searching…" : result.fromCache ? "Loaded from cache" : `Fetched in ${result.ms} ms`;

    return (
      <div style={block}>
        <Title>Results — {total.toLocaleString("en-US")}</Title>
        <span aria-live="polite" style={hint}>
          Page {page} of {pages}&nbsp;·&nbsp;{source}
          {total > PAGE_SIZE * MAX_PAGES ? ` · OMDb only serves the first ${MAX_PAGES} pages` : ""}
        </span>
        <div style={{ ...stack, opacity: loading ? 0.7 : 1, transition: "all 0.2s ease-in-out" }}>
          {movies.map((movie, index) => (
            <MovieCard
              key={movie.imdbID}
              href={`#/movie/${movie.imdbID}`}
              title={movie.Title}
              year={movie.Year}
              type={movie.Type}
              poster={movie.Poster}
              saved={savedIds.has(movie.imdbID)}
              index={index}
              total={movies.length}
              onToggleSaved={() => onToggleFavorite(movie)}
            />
          ))}
        </div>
        <Pagination page={page} pages={pages} disabled={loading} onChange={onPageChange} />
      </div>
    );
  };

  return (
    <>
      <SearchBar
        value={input}
        typing={typing}
        type={type}
        year={year}
        onChange={onInputChange}
        onSubmit={onSubmit}
        onTypeChange={onTypeChange}
        onYearChange={onYearChange}
      />
      {renderResults()}
    </>
  );
};