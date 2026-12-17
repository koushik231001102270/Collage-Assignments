import React from "react";
import { bodyText, meta } from "../ui";

interface FactListProps {
  facts: { label: string; value: string }[];
}

function getBorderRadius(index: number, totalItems: number) {
  if (totalItems === 1) return "20px";
  if (index === 0) return "20px 20px 4px 4px";
  if (index === totalItems - 1) return "4px 4px 20px 20px";
  return "4px";
}

export const FactList: React.FC<FactListProps> = ({ facts }) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
      {facts.map((fact, index) => (
        <div key={fact.label} style={{
          background: "var(--secondary)", borderRadius: getBorderRadius(index, facts.length),
          padding: "14px 18px", display: "flex", flexDirection: "column", gap: "6px",
        }}>
          <span style={meta}>{fact.label}</span>
          <span style={{ ...bodyText, userSelect: "text", overflowWrap: "anywhere" }}>{fact.value}</span>
        </div>
      ))}
    </div>
  );
};