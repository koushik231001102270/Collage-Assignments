import React, { useState } from "react";
import { formatMoney } from "../expenses";
import type { Category } from "../expenses";

interface MonthlySummaryProps {
  income: number;
  expense: number;
  topCategory?: Category;
}

interface StatRowProps {
  label: string;
  value: string;
  index: number;
  total: number;
}

function getBorderRadius(index: number, totalItems: number) {
  if (totalItems === 1) return "20px";
  if (index === 0) return "20px 20px 4px 4px";
  if (index === totalItems - 1) return "4px 4px 20px 20px";
  return "4px";
}

const StatRow: React.FC<StatRowProps> = ({ label, value, index, total }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? "rgba(255, 255, 255, 0.1)" : "var(--secondary)",
        borderRadius: getBorderRadius(index, total),
        display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px",
        padding: "14px 18px", transition: "all 0.2s ease-in-out", cursor: "default",
      }}
    >
      <span style={{ fontSize: "16px", color: "var(--subdued)" }}>{label}</span>
      <span style={{ fontSize: "16px", color: "var(--default)", whiteSpace: "nowrap" }}>{value}</span>
    </div>
  );
};

export const MonthlySummary: React.FC<MonthlySummaryProps> = ({ income, expense, topCategory }) => {
  const rows: [string, string][] = [
    ["Income", formatMoney(income)],
    ["Expenses", formatMoney(expense)],
    ["Balance", formatMoney(income - expense)],
    ["Top category", topCategory ?? "—"],
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
      {rows.map(([label, value], index) => (
        <StatRow key={label} label={label} value={value} index={index} total={rows.length} />
      ))}
    </div>
  );
};