import React, { useState } from "react";
import { Title } from "../../components/Title";
import { isWebLink, mediaKind } from "../blogs";
import type { Media } from "../blogs";
import { block, clampOneLine, errorText, field, meta, pill } from "../ui";

interface MediaEditorProps {
  media: Media[];
  onChange: (media: Media[]) => void;
}

function getBorderRadius(index: number, totalItems: number) {
  if (totalItems === 1) return "20px";
  if (index === 0) return "20px 20px 4px 4px";
  if (index === totalItems - 1) return "4px 4px 20px 20px";
  return "4px";
}

export const MediaEditor: React.FC<MediaEditorProps> = ({ media, onChange }) => {
  const [url, setUrl] = useState("");
  const [focused, setFocused] = useState(false);
  const [error, setError] = useState("");

  const add = () => {
    const value = url.trim();
    if (!isWebLink(value)) return setError("Paste a full link that starts with https://");
    onChange([...media, { kind: mediaKind(value), url: value }]);
    setUrl("");
    setError("");
  };

  return (
    <div style={block}>
      <Title>Images and videos — {media.length}</Title>
      <div style={{ display: "flex", gap: "2px" }}>
        <input
          className="blog-input" type="url" aria-label="Image or video link"
          placeholder="Image, .mp4 or YouTube link"
          value={url} onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            add();
          }}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          style={{ ...field(focused, "20px 4px 4px 20px"), flex: 1 }}
        />
        <button type="button" onClick={add} style={{ ...pill, borderRadius: "4px 20px 20px 4px", padding: "6px 18px" }}>
          Add
        </button>
      </div>
      {error && <span role="alert" style={errorText}>{error}</span>}
      {media.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          {media.map((item, index) => (
            <div key={`${index}-${item.url}`} style={{
              background: "var(--secondary)", borderRadius: getBorderRadius(index, media.length),
              display: "flex", alignItems: "center", gap: "16px", padding: "14px 18px",
            }}>
              <span style={{ ...meta, width: "44px", flexShrink: 0 }}>{item.kind}</span>
              <span style={{ flex: 1, minWidth: 0, fontSize: "12px", letterSpacing: "0.5px", color: "var(--subdued)", opacity: 0.7, ...clampOneLine }}>
                {item.url}
              </span>
              <button
                type="button"
                aria-label={`Remove ${item.kind} ${index + 1}`}
                onClick={() => onChange(media.filter((_, position) => position !== index))}
                style={{ ...pill, flexShrink: 0 }}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};