import React, { useState } from "react";
import { youTubeId } from "../blogs";
import type { MediaKind } from "../blogs";
import { clampOneLine, meta } from "../ui";

interface MediaItemProps {
  kind: MediaKind;
  url: string;
  title: string;
  borderRadius: string;
}

export const MediaItem: React.FC<MediaItemProps> = ({ kind, url, title, borderRadius }) => {
  const [failed, setFailed] = useState(false);
  const frame: React.CSSProperties = { borderRadius, overflow: "hidden", background: "var(--secondary)" };
  const youTube = kind === "video" ? youTubeId(url) : null;

  if (failed) {
    return (
      <div style={{ ...frame, padding: "14px 18px", display: "flex", flexDirection: "column", gap: "6px" }}>
        <span style={meta}>{kind} unavailable</span>
        <span style={{ fontSize: "12px", letterSpacing: "0.5px", color: "var(--subdued)", opacity: 0.7, ...clampOneLine }}>
          {url}
        </span>
      </div>
    );
  }

  return (
    <div style={frame}>
      {youTube ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youTube}`}
          title={`Video in ${title}`}
          allow="encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          style={{ display: "block", width: "100%", aspectRatio: "16 / 9", border: "none" }}
        />
      ) : kind === "video" ? (
        <video
          src={url}
          controls
          preload="metadata"
          onError={() => setFailed(true)}
          style={{ display: "block", width: "100%", background: "var(--background)" }}
        />
      ) : (
        <img
          src={url}
          alt={`Image in ${title}`}
          draggable={false}
          onError={() => setFailed(true)}
          style={{ display: "block", width: "100%", height: "auto" }}
        />
      )}
    </div>
  );
};