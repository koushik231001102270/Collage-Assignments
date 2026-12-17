import React, { useState } from "react";
import { formatType, initials, posterUrl } from "../movies";
import { avatar, bodyText, clampOneLine, detailText, pill } from "../ui";

interface MovieCardProps {
  href: string;
  title: string;
  year: string;
  type: string;
  poster: string;
  saved: boolean;
  index: number;
  total: number;
  onToggleSaved: () => void;
}

function getBorderRadius(index: number, totalItems: number) {
  if (totalItems === 1) return "20px";
  if (index === 0) return "20px 20px 4px 4px";
  if (index === totalItems - 1) return "4px 4px 20px 20px";
  return "4px";
}

export const MovieCard: React.FC<MovieCardProps> = ({
  href, title, year, type, poster, saved, index, total, onToggleSaved,
}) => {
  const [hovered, setHovered] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const src = posterUrl(poster);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? "rgba(255, 255, 255, 0.1)" : "var(--secondary)",
        borderRadius: getBorderRadius(index, total),
        display: "flex", alignItems: "center", gap: "16px", padding: "14px 18px",
        transition: "all 0.2s ease-in-out",
      }}
    >
      <a
        href={href}
        style={{ display: "flex", alignItems: "center", gap: "16px", flex: 1, minWidth: 0, textDecoration: "none", cursor: "default" }}
      >
        <div style={avatar}>
          {src && !imageFailed ? (
            <img
              src={src} alt="" loading="lazy" decoding="async" draggable={false}
              onError={() => setImageFailed(true)}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : initials(title)}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px", minWidth: 0, flex: 1 }}>
          <span style={{ ...bodyText, ...clampOneLine }}>{title}</span>
          <span style={{ ...detailText, ...clampOneLine }}>{year}&nbsp;·&nbsp;{formatType(type)}</span>
        </div>
      </a>
      <button
        type="button"
        aria-pressed={saved}
        aria-label={saved ? `Remove ${title} from favorites` : `Add ${title} to favorites`}
        onClick={onToggleSaved}
        style={{
          ...pill, flexShrink: 0,
          background: saved ? "rgba(255, 255, 255, 0.1)" : "var(--background)",
          color: saved ? "var(--default)" : "var(--subdued)",
        }}
      >
        {saved ? "Saved" : "Save"}
      </button>
    </div>
  );
};