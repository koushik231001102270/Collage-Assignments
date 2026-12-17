import React, { useState } from "react";
import { formatMoney } from "../expenses";
import type { Category, CategoryFilter, CategoryTotal } from "../expenses";
import { clampOneLine, emptyCard, meta, swatch } from "../ui";

interface CategoryPieChartProps {
  slices: CategoryTotal[];
  active: CategoryFilter;
  onSelect: (category: Category) => void;
}

interface Arc extends CategoryTotal {
  start: number;
  end: number;
  tone: string;
}

interface LegendRowProps {
  category: Category;
  amount: number;
  share: number;
  tone: string;
  active: boolean;
  highlighted: boolean;
  borderRadius: string;
  onHover: (category: Category | null) => void;
  onSelect: (category: Category) => void;
}

const SIZE = 160;
const OUTER = SIZE / 2;
const INNER = 56;
const tones = ["var(--default)", "var(--subdued)", "var(--border)"];
const restTone = "rgba(255, 255, 255, 0.1)";

function getBorderRadius(index: number, totalItems: number) {
  if (totalItems === 1) return "20px";
  if (index === 0) return "20px 20px 4px 4px";
  if (index === totalItems - 1) return "4px 4px 20px 20px";
  return "4px";
}

function point(radius: number, angle: number) {
  return `${OUTER + radius * Math.sin(angle)} ${OUTER - radius * Math.cos(angle)}`;
}

function slicePath(start: number, end: number) {
  const large = end - start > Math.PI ? 1 : 0;
  return `M ${point(OUTER, start)} A ${OUTER} ${OUTER} 0 ${large} 1 ${point(OUTER, end)} L ${point(INNER, end)} A ${INNER} ${INNER} 0 ${large} 0 ${point(INNER, start)} Z`;
}

function toArcs(slices: CategoryTotal[], total: number) {
  const arcs: Arc[] = [];
  let start = 0;
  for (const [index, slice] of slices.entries()) {
    const sweep = (slice.amount / total) * Math.PI * 2;
    const end = start + Math.min(sweep, Math.PI * 2 - 0.001);
    arcs.push({ ...slice, start, end, tone: index < tones.length ? tones[index] : restTone });
    start += sweep;
  }
  return arcs;
}

const LegendRow: React.FC<LegendRowProps> = ({
  category, amount, share, tone, active, highlighted, borderRadius, onHover, onSelect,
}) => (
  <button
    aria-pressed={active}
    onClick={() => onSelect(category)}
    onMouseEnter={() => onHover(category)}
    onMouseLeave={() => onHover(null)}
    style={{
      font: "inherit", border: "none", textAlign: "left", width: "100%",
      background: highlighted ? "rgba(255, 255, 255, 0.1)" : "var(--secondary)",
      borderRadius, display: "flex", alignItems: "center", gap: "16px", padding: "14px 18px",
      transition: "all 0.2s ease-in-out", cursor: "default",
    }}
  >
    <span style={{ ...swatch, background: tone }} />
    <span style={{ flex: 1, minWidth: 0, fontSize: "16px", color: "var(--default)", ...clampOneLine }}>{category}</span>
    <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px", flexShrink: 0, whiteSpace: "nowrap" }}>
      <span style={{ fontSize: "16px", color: "var(--default)" }}>{formatMoney(amount)}</span>
      <span style={meta}>{share}%</span>
    </span>
  </button>
);

export const CategoryPieChart: React.FC<CategoryPieChartProps> = ({ slices, active, onSelect }) => {
  const [hovered, setHovered] = useState<Category | null>(null);

  if (slices.length === 0) return <div style={emptyCard}>No expenses this month</div>;

  const total = slices.reduce((sum, slice) => sum + slice.amount, 0);
  const arcs = toArcs(slices, total);
  const focused = arcs.find((arc) => arc.category === (hovered ?? active));
  const rows = arcs.length + 1;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
      <div style={{
        background: "var(--secondary)", borderRadius: getBorderRadius(0, rows),
        padding: "14px 18px", display: "flex", justifyContent: "center",
      }}>
        <svg width={SIZE} height={SIZE} role="img" aria-label="Expenses by category" style={{ display: "block" }}>
          {arcs.map((arc) => (
            <path
              key={arc.category}
              d={slicePath(arc.start, arc.end)}
              onClick={() => onSelect(arc.category)}
              onMouseEnter={() => setHovered(arc.category)}
              onMouseLeave={() => setHovered(null)}
              style={{
                fill: arc.tone, stroke: "var(--secondary)", strokeWidth: 2,
                opacity: focused && focused.category !== arc.category ? 0.4 : 1,
                transition: "all 0.2s ease-in-out",
              }}
            />
          ))}
          <text x={OUTER} y={OUTER - 2} textAnchor="middle" style={{ fontSize: "16px", fill: "var(--default)", pointerEvents: "none" }}>
            {formatMoney(focused ? focused.amount : total)}
          </text>
          <text x={OUTER} y={OUTER + 18} textAnchor="middle" style={{ fontSize: "12px", letterSpacing: "0.5px", fill: "var(--subdued)", pointerEvents: "none" }}>
            {(focused ? focused.category : "Spent").toUpperCase()}
          </text>
        </svg>
      </div>
      {arcs.map((arc, index) => (
        <LegendRow
          key={arc.category}
          category={arc.category}
          amount={arc.amount}
          share={Math.round((arc.amount / total) * 100)}
          tone={arc.tone}
          active={arc.category === active}
          highlighted={arc.category === active || arc.category === focused?.category}
          borderRadius={getBorderRadius(index + 1, rows)}
          onHover={setHovered}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
};