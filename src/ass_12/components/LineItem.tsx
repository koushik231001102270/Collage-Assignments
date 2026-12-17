import React, { useState } from "react";
import { clampOneLine, meta, thumb } from "../ui";

interface LineItemProps {
  title: string;
  image: string;
  detail: string;
  amount: string;
  index: number;
  total: number;
  actions?: React.ReactNode;
}

function getBorderRadius(index: number, totalItems: number) {
  if (totalItems === 1) return "20px";
  if (index === 0) return "20px 20px 4px 4px";
  if (index === totalItems - 1) return "4px 4px 20px 20px";
  return "4px";
}

export const LineItem: React.FC<LineItemProps> = ({ title, image, detail, amount, index, total, actions }) => {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div style={{
      background: "var(--secondary)", borderRadius: getBorderRadius(index, total),
      padding: "14px 18px", display: "flex", flexDirection: "column", gap: "12px",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <div style={{ ...thumb, ...meta, color: "var(--background)" }}>
          {imageFailed ? title.slice(0, 2) : (
            <img src={image} alt="" draggable={false} onError={() => setImageFailed(true)}
              style={{ width: "100%", height: "100%", objectFit: "contain" }} />
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px", minWidth: 0, flex: 1 }}>
          <span style={{ fontSize: "16px", color: "var(--default)", ...clampOneLine }}>{title}</span>
          <span style={{ fontSize: "12px", letterSpacing: "0.5px", color: "var(--subdued)", opacity: 0.7, ...clampOneLine }}>
            {detail}
          </span>
        </div>
        <span style={{ fontSize: "16px", color: "var(--default)", flexShrink: 0, whiteSpace: "nowrap" }}>{amount}</span>
      </div>
      {actions && (
        <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          {actions}
        </div>
      )}
    </div>
  );
};