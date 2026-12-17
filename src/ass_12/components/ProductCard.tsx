import React, { useState } from "react";
import { formatCategory, formatMoney } from "../pricing";
import { clampOneLine, meta, pill, thumb } from "../ui";

export interface ProductCardProps {
  id: number;
  title: string;
  category: string;
  price: number;
  image: string;
  rating: number;
  reviews: number;
  inCart: number;
  index?: number;
  total?: number;
  onAdd: () => void;
}

function getBorderRadius(index: number, totalItems: number) {
  if (totalItems === 1) return "20px";
  if (index === 0) return "20px 20px 4px 4px";
  if (index === totalItems - 1) return "4px 4px 20px 20px";
  return "4px";
}

export const ProductCard: React.FC<ProductCardProps> = ({
  id, title, category, price, image, rating, reviews, inCart, index = 0, total = 1, onAdd,
}) => {
  const [hovered, setHovered] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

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
        href={`#/products/${id}`}
        style={{ display: "flex", alignItems: "center", gap: "16px", flex: 1, minWidth: 0, textDecoration: "none", cursor: "default" }}
      >
        <div style={{ ...thumb, ...meta, color: "var(--background)" }}>
          {imageFailed ? title.slice(0, 2) : (
            <img src={image} alt="" draggable={false} onError={() => setImageFailed(true)}
              style={{ width: "100%", height: "100%", objectFit: "contain" }} />
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px", minWidth: 0, flex: 1 }}>
          <span style={{ fontSize: "16px", color: "var(--default)", ...clampOneLine }}>{title}</span>
          <span style={{ fontSize: "12px", letterSpacing: "0.5px", color: "var(--subdued)", opacity: 0.7, ...clampOneLine }}>
            {formatCategory(category)}&nbsp;·&nbsp;{rating.toFixed(1)} / 5&nbsp;·&nbsp;{reviews} reviews
            {inCart > 0 ? ` · ${inCart} in cart` : ""}
          </span>
        </div>
      </a>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px", flexShrink: 0 }}>
        <span style={{ fontSize: "16px", color: "var(--default)", whiteSpace: "nowrap" }}>{formatMoney(price)}</span>
        <button onClick={onAdd} aria-label={`Add ${title} to cart`} style={pill}>Add</button>
      </div>
    </div>
  );
};