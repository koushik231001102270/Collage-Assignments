import React, { useState } from "react";
import { Title } from "../../components/Title";
import { ApiKeyForm } from "../components/ApiKeyForm";
import { FactList } from "../components/FactList";
import { Notice } from "../components/Notice";
import { RatingBars } from "../components/RatingBars";
import { formatType, posterUrl, present } from "../movies";
import type { MovieDetails, MovieSummary, Rating } from "../omdb";
import { backLink, block, card, detailText, hint, meta, primary } from "../ui";
import type { RequestView } from "../useOmdb";

interface DetailsPageProps {
  view: RequestView<MovieDetails>;
  from: "search" | "favorites";
  hasKey: boolean;
  saved: boolean;
  onToggleFavorite: (movie: MovieSummary) => void;
  onRetry: () => void;
  onSaveKey: (key: string) => void;
}

export const DetailsPage: React.FC<DetailsPageProps> = ({
  view, from, hasKey, saved, onToggleFavorite, onRetry, onSaveKey,
}) => {
  const [posterFailed, setPosterFailed] = useState(false);

  const renderBody = () => {
    if (!hasKey) return <ApiKeyForm onSave={onSaveKey} />;
    if (view.status === "error") {
      if (view.error.kind === "key") return <ApiKeyForm error={view.error.message} onSave={onSaveKey} />;
      return <Notice message="Couldn't load this title" detail={view.error.message} actionLabel="Retry" onAction={onRetry} />;
    }
    if (view.status !== "success") return <Notice message="Loading title…" />;

    const { data: movie, fromCache, ms } = view.result;
    const poster = posterUrl(movie.Poster);
    const metaLine = [present(movie.Year), present(movie.Rated), present(movie.Runtime), formatType(movie.Type)]
      .filter(Boolean)
      .join(" · ");

    const ratings: Rating[] = movie.Ratings && movie.Ratings.length > 0
      ? movie.Ratings
      : present(movie.imdbRating) ? [{ Source: "Internet Movie Database", Value: `${movie.imdbRating}/10` }] : [];
    const ratingNote = [
      present(movie.imdbVotes) ? `${movie.imdbVotes} IMDb votes` : "",
      present(movie.Metascore) ? `Metascore ${movie.Metascore}` : "",
    ].filter(Boolean).join(" · ");

    const rawFacts: [string, string | undefined][] = [
      ["Director", movie.Director],
      ["Writer", movie.Writer],
      ["Cast", movie.Actors],
      ["Released", movie.Released],
      ["Seasons", movie.totalSeasons],
      ["Language", movie.Language],
      ["Country", movie.Country],
      ["Awards", movie.Awards],
      ["Box office", movie.BoxOffice],
    ];
    const facts = rawFacts.map(([label, value]) => ({ label, value: present(value) })).filter((fact) => fact.value !== "");

    return (
      <>
        <article style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          <div style={{
            background: "var(--secondary)", borderRadius: "20px 20px 4px 4px", padding: "24px",
            display: "flex", justifyContent: "center",
          }}>
            {poster && !posterFailed ? (
              <img
                src={poster} alt={`Poster for ${movie.Title}`} draggable={false}
                onError={() => setPosterFailed(true)}
                style={{ width: "200px", maxWidth: "100%", aspectRatio: "2 / 3", objectFit: "cover", borderRadius: "4px" }}
              />
            ) : (
              <div style={{
                ...meta, width: "200px", maxWidth: "100%", aspectRatio: "2 / 3", borderRadius: "4px",
                background: "var(--background)", display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                No poster
              </div>
            )}
          </div>
          <div style={{ ...card, borderRadius: "4px" }}>
            <h2 style={{ overflowWrap: "anywhere" }}>{movie.Title}</h2>
            {metaLine && <span style={meta}>{metaLine}</span>}
            {present(movie.Genre) && <span style={detailText}>{movie.Genre}</span>}
          </div>
          <div style={{ ...card, borderRadius: "4px 4px 20px 20px" }}>
            <p style={{ userSelect: "text" }}>{present(movie.Plot) || "No plot summary available."}</p>
          </div>
        </article>

        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <button type="button" aria-pressed={saved} onClick={() => onToggleFavorite(movie)} style={primary}>
            {saved ? "Remove from favorites" : "Add to favorites"}
          </button>
          <span style={hint}>{fromCache ? "Loaded from cache" : `Fetched in ${ms} ms`}</span>
        </div>

        <div style={block}>
          <Title>Ratings</Title>
          {ratings.length === 0 ? <Notice message="No ratings yet" /> : <RatingBars ratings={ratings} />}
          {ratingNote && <span style={hint}>{ratingNote}</span>}
        </div>

        {facts.length > 0 && (
          <div style={block}>
            <Title>Details</Title>
            <FactList facts={facts} />
          </div>
        )}
      </>
    );
  };

  return (
    <>
      {from === "favorites"
        ? <a href="#/favorites" className="text-underline" style={backLink}>← Favorites</a>
        : <a href="#/" className="text-underline" style={backLink}>← Search results</a>}
      {renderBody()}
    </>
  );
};