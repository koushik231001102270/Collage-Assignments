import React from "react";
import { formatPercent, isBelow } from "../attendance";
import type { GroupBy, ReportRow } from "../types";
import { bodyText, clampOneLine, detailText, errorText } from "../ui";

interface PercentBarsProps {
  rows: ReportRow[];
  groupBy: GroupBy;
  threshold: number;
}

function getBorderRadius(index: number, totalItems: number) {
  if (totalItems === 1) return "20px";
  if (index === 0) return "20px 20px 4px 4px";
  if (index === totalItems - 1) return "4px 4px 20px 20px";
  return "4px";
}

function describe(row: ReportRow, groupBy: GroupBy) {
  const numbers = groupBy === "student"
    ? `${row.attended} of ${row.total} classes attended`
    : `${row.classes} classes · ${row.counts.A} absent`;
  return [row.detail, numbers].filter(Boolean).join(" · ");
}

export const PercentBars: React.FC<PercentBarsProps> = ({ rows, groupBy, threshold }) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
      {rows.map((row, index) => {
        const below = isBelow(row.percent, threshold);
        return (
          <div key={row.key} style={{
            background: "var(--secondary)", borderRadius: getBorderRadius(index, rows.length),
            padding: "14px 18px", display: "flex", flexDirection: "column", gap: "12px",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px", minWidth: 0, flex: 1 }}>
                <span style={{ ...bodyText, ...clampOneLine }}>{row.label}</span>
                <span style={{ ...detailText, ...clampOneLine }}>{describe(row, groupBy)}</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px", flexShrink: 0 }}>
                <span style={bodyText}>{formatPercent(row.percent)}</span>
                {below && <span style={errorText}>Below {threshold}%</span>}
              </div>
            </div>
            <div aria-hidden="true" style={{ position: "relative", height: "8px", borderRadius: "4px", background: "var(--background)" }}>
              <div style={{
                width: `${row.percent}%`, height: "100%", borderRadius: "4px",
                background: below ? "var(--border)" : "var(--subdued)", transition: "all 0.2s ease-in-out",
              }} />
              <div style={{
                position: "absolute", left: `${threshold}%`, top: "-6px", bottom: "-6px",
                width: "2px", marginLeft: "-1px", background: "var(--default)", opacity: 0.7,
              }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};