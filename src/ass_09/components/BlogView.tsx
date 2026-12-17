import React from "react";
import { countWords, formatDate } from "../blogs";
import type { Blog } from "../blogs";
import { errorText, labelRow, meta, pill } from "../ui";
import { MediaItem } from "./MediaItem";

interface BlogViewProps {
  blog: Blog;
  deleting: boolean;
  error?: string;
  onEdit: () => void;
  onDelete: () => void;
}

const card: React.CSSProperties = {
  background: "var(--secondary)", padding: "14px 18px", display: "flex", flexDirection: "column",
};

function getBorderRadius(index: number, totalItems: number) {
  if (totalItems === 1) return "20px";
  if (index === 0) return "20px 20px 4px 4px";
  if (index === totalItems - 1) return "4px 4px 20px 20px";
  return "4px";
}

export const BlogView: React.FC<BlogViewProps> = ({ blog, deleting, error, onEdit, onDelete }) => {
  const paragraphs = blog.content.split(/\n\s*\n/).map((text) => text.trim()).filter(Boolean);
  const items = blog.media.length + 2;

  return (
    <>
      <div style={labelRow}>
        <a href="#/" className="text-underline" style={{ fontSize: "12px", letterSpacing: ".04em", lineHeight: "16px", cursor: "default" }}>
          ← All posts
        </a>
        <div style={{ display: "flex", gap: "2px" }}>
          <button onClick={onEdit} style={{ ...pill, borderRadius: "20px 4px 4px 20px" }}>Edit</button>
          <button
            onClick={onDelete}
            disabled={deleting}
            style={{ ...pill, borderRadius: "4px 20px 20px 4px", opacity: deleting ? 0.7 : 1 }}
          >
            {deleting ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>

      <article style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
        <header style={{ ...card, gap: "6px", borderRadius: getBorderRadius(0, items) }}>
          <h2 style={{ overflowWrap: "anywhere", userSelect: "text" }}>{blog.title}</h2>
          <span style={meta}>
            {blog.author}&nbsp;·&nbsp;{formatDate(blog.createdAt)}&nbsp;·&nbsp;{countWords(blog.content)} words
          </span>
          {blog.updatedAt !== blog.createdAt && (
            <span style={{ ...meta, color: "var(--default)", opacity: 0.7 }}>Edited {formatDate(blog.updatedAt)}</span>
          )}
        </header>
        <div style={{ ...card, gap: "16px", borderRadius: getBorderRadius(1, items) }}>
          {paragraphs.map((text, index) => (
            <p key={index} style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", userSelect: "text" }}>{text}</p>
          ))}
        </div>
        {blog.media.map((item, index) => (
          <MediaItem
            key={`${index}-${item.url}`}
            kind={item.kind}
            url={item.url}
            title={blog.title}
            borderRadius={getBorderRadius(index + 2, items)}
          />
        ))}
      </article>

      {error && <span role="alert" style={errorText}>{error}</span>}
    </>
  );
};