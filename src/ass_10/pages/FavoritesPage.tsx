import React, { useState } from "react";
import { Title } from "../../components/Title";
import { MovieCard } from "../components/MovieCard";
import { Notice } from "../components/Notice";
import { Segmented } from "../components/Segmented";
import { sortFavorites } from "../movies";
import type { Favorite, FavoriteSort } from "../movies";
import type { MovieSummary } from "../omdb";
import { navigate } from "../router";
import { block, hint, stack } from "../ui";

interface FavoritesPageProps {
  favorites: Favorite[];
  onToggleFavorite: (movie: MovieSummary) => void;
}

const sortOptions: { value: FavoriteSort; label: string }[] = [
  { value: "recent", label: "Recently added" },
  { value: "title", label: "Title" },
  { value: "year", label: "Newest first" },
];

export const FavoritesPage: React.FC<FavoritesPageProps> = ({ favorites, onToggleFavorite }) => {
  const [sort, setSort] = useState<FavoriteSort>("recent");

  if (favorites.length === 0) {
    return <Notice message="No favorites yet" actionLabel="Search titles" onAction={() => navigate("/")} />;
  }

  const list = sortFavorites(favorites, sort);

  return (
    <div style={block}>
      <Title>Favorites — {favorites.length}</Title>
      <Segmented label="Sort" options={sortOptions} value={sort} onChange={setSort} />
      <div style={stack}>
        {list.map((movie, index) => (
          <MovieCard
            key={movie.imdbID}
            href={`#/movie/${movie.imdbID}?from=favorites`}
            title={movie.Title}
            year={movie.Year}
            type={movie.Type}
            poster={movie.Poster}
            saved
            index={index}
            total={list.length}
            onToggleSaved={() => onToggleFavorite(movie)}
          />
        ))}
      </div>
      <span style={hint}>Select a title to open its details. Favorites stay saved in this browser.</span>
    </div>
  );
};