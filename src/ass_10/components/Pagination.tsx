import React from "react";
import { pageItems } from "../movies";

interface PaginationProps {
  page: number;
  pages: number;
  disabled: boolean;
  onChange: (page: number) => void;
}

const cell: React.CSSProperties = {
  font: "inherit", fontSize: "12px", letterSpacing: ".04em", lineHeight: "16px",
  padding: "6px 12px", minWidth: "36px", textAlign: "center", border: "none", borderRadius: "4px",
  background: "var(--secondary)", color: "var(--subdued)",
  transition: "all 0.2s ease-in-out", cursor: "default",
};

export const Pagination: React.FC<PaginationProps> = ({ page, pages, disabled, onChange }) => {
  if (pages <= 1) return null;

  return (
    <nav aria-label="Result pages" style={{ display: "flex", gap: "2px", flexWrap: "wrap" }}>
      <button
        type="button" aria-label="Previous page" disabled={disabled || page <= 1}
        onClick={() => onChange(page - 1)}
        style={{ ...cell, borderRadius: "20px 4px 4px 20px", opacity: page <= 1 ? 0.7 : 1 }}
      >
        ←
      </button>
      {pageItems(page, pages).map((item, index) =>
        item === "gap" ? (
          <span key={`gap-${index}`} aria-hidden="true" style={cell}>…</span>
        ) : (
          <button
            key={item}
            type="button"
            aria-label={`Page ${item}`}
            aria-current={item === page ? "page" : undefined}
            disabled={disabled}
            onClick={() => onChange(item)}
            style={{
              ...cell,
              background: item === page ? "rgba(255, 255, 255, 0.1)" : "var(--secondary)",
              color: item === page ? "var(--default)" : "var(--subdued)",
            }}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button" aria-label="Next page" disabled={disabled || page >= pages}
        onClick={() => onChange(page + 1)}
        style={{ ...cell, borderRadius: "4px 20px 20px 4px", opacity: page >= pages ? 0.7 : 1 }}
      >
        →
      </button>
    </nav>
  );
};