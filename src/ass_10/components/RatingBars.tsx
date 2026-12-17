import React from "react";
import { ratingLabel, ratingPercent } from "../movies";
import type { Rating } from "../omdb";
import { bodyText, clampOneLine } from "../ui";

interface RatingBarsProps {
  ratings: Rating[];
}

function getBorderRadius(index: number, totalItems: number) {
  if (totalItems === 1) return "20px";
  if (index === 0) return "20px 20px 4px 4px";
  if (index === totalItems - 1) return "4px 4px 20px 20px";
  return "4px";
}

export const RatingBars: React.FC<RatingBarsProps> = ({ ratings }) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
      {ratings.map((rating, index) => {
        const percent = ratingPercent(rating.Value);
        return (
          <div key={rating.Source} style={{
            background: "var(--secondary)", borderRadius: getBorderRadius(index, ratings.length),
            padding: "14px 18px", display: "flex", flexDirection: "column", gap: "12px",
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px" }}>
              <span style={{ ...bodyText, ...clampOneLine }}>{ratingLabel(rating.Source)}</span>
              <span style={{ ...bodyText, flexShrink: 0 }}>{rating.Value}</span>
            </div>
            {percent !== null && (
              <div aria-hidden="true" style={{ height: "8px", borderRadius: "4px", background: "var(--background)" }}>
                <div style={{ width: `${percent}%`, height: "100%", borderRadius: "4px", background: "var(--subdued)" }} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};