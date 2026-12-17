import React from "react";
import { clampOneLine, detailText, errorText, meta } from "../ui";

export interface StatTile {
  label: string;
  value: string;
  note?: string;
  alert?: boolean;
}

interface StatTilesProps {
  items: StatTile[];
}

const radii = ["20px 4px 4px 4px", "4px 20px 4px 4px", "4px 4px 4px 20px", "4px 4px 20px 4px"];

export const StatTiles: React.FC<StatTilesProps> = ({ items }) => {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "2px" }}>
      {items.map((item, index) => (
        <div key={item.label} style={{
          background: "var(--secondary)", borderRadius: radii[index] ?? "4px", padding: "14px 18px",
          display: "flex", flexDirection: "column", gap: "6px", minWidth: 0,
        }}>
          <span style={{ ...meta, ...clampOneLine }}>{item.label}</span>
          <span style={{ fontSize: "16px", color: "var(--default)" }}>{item.value}</span>
          {item.note && <span style={item.alert ? errorText : detailText}>{item.note}</span>}
        </div>
      ))}
    </div>
  );
};