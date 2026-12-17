import React, { useState } from "react";
import { formatDate, initials } from "../blogs";
import { clampOneLine, meta } from "../ui";

export interface BlogCardProps {
  id: string;
  title: string;
  author: string;
  excerpt: string;
  createdAt: string;
  words: number;
  cover?: string;
  index?: number;
  total?: number;
}

function getBorderRadius(index: number, totalItems: number) {
  if (totalItems === 1) return "20px";
  if (index === 0) return "20px 20px 4px 4px";
  if (index === totalItems - 1) return "4px 4px 20px 20px";
  return "4px";
}

export const BlogCard: React.FC<BlogCardProps> = ({
  id, title, author, excerpt, createdAt, words, cover, index = 0, total = 1,
}) => {
  const [hovered, setHovered] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);

  return (
    <a
      href={`#/blogs/${encodeURIComponent(id)}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? "rgba(255, 255, 255, 0.1)" : "var(--secondary)",
        borderRadius: getBorderRadius(index, total),
        display: "flex",
        alignItems: "center",
        gap: "16px",
        padding: "14px 18px",
        textDecoration: "none",
        transition: "all 0.2s ease-in-out",
        cursor: "default",
      }}
    >
      <div style={{
        width: "44px", height: "44px", flexShrink: 0,
        borderRadius: "50%", overflow: "hidden",
        background: "var(--background)", border: "1px solid var(--border)",
        display: "flex", alignItems: "center", justifyContent: "center",
        ...meta,
      }}>
        {cover && !coverFailed ? (
          <img
            src={cover} alt="" draggable={false}
            onError={() => setCoverFailed(true)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : initials(title)}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "6px", minWidth: 0, flex: 1 }}>
        <span style={{ fontSize: "16px", color: "var(--default)", ...clampOneLine }}>{title}</span>
        <span style={{ fontSize: "12px", letterSpacing: "0.5px", color: "var(--subdued)", opacity: 0.7, ...clampOneLine }}>
          {author}&nbsp;·&nbsp;{excerpt.replace(/\s+/g, " ")}
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px", flexShrink: 0, whiteSpace: "nowrap" }}>
        <span style={meta}>{formatDate(createdAt)}</span>
        <span style={{ ...meta, color: "var(--default)", opacity: 0.7 }}>{words} words</span>
      </div>
    </a>
  );
};