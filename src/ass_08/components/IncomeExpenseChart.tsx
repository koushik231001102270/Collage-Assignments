import React, { useState } from "react";
import { formatMoney, formatMonth } from "../expenses";
import type { MonthTotal } from "../expenses";
import { chartCard, meta, swatch } from "../ui";
import { useWidth } from "../useWidth";

interface IncomeExpenseChartProps {
  months: MonthTotal[];
  selected: string;
  onSelect: (month: string) => void;
}

const PLOT = 160;
const LABEL = 24;
const series = [
  { key: "income", label: "Income", tone: "var(--default)" },
  { key: "expense", label: "Expense", tone: "var(--border)" },
] as const;

const axisText: React.CSSProperties = {
  fontSize: "12px", letterSpacing: "0.5px", transition: "all 0.2s ease-in-out",
};

function barPath(x: number, width: number, height: number) {
  const r = Math.min(4, width / 2, height);
  const top = PLOT - height;
  return `M ${x} ${PLOT} V ${top + r} A ${r} ${r} 0 0 1 ${x + r} ${top} H ${x + width - r} A ${r} ${r} 0 0 1 ${x + width} ${top + r} V ${PLOT} Z`;
}

export const IncomeExpenseChart: React.FC<IncomeExpenseChartProps> = ({ months, selected, onSelect }) => {
  const [ref, width] = useWidth();
  const [hovered, setHovered] = useState<number | null>(null);

  const max = Math.max(1, ...months.flatMap((m) => [m.income, m.expense]));
  const groupWidth = width / months.length;
  const barWidth = Math.max(4, Math.min(20, (groupWidth - 18) / 2));
  const focus = hovered ?? Math.max(0, months.findIndex((m) => m.month === selected));
  const current = months[focus];

  return (
    <div style={chartCard}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 16px" }}>
        {series.map((s) => (
          <span key={s.key} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", letterSpacing: "0.5px" }}>
            <span style={{ ...swatch, background: s.tone }} />
            <span style={{ color: "var(--subdued)" }}>{s.label}</span>
            <span style={{ color: "var(--default)" }}>{formatMoney(current[s.key])}</span>
          </span>
        ))}
        <span style={{ ...meta, marginLeft: "auto" }}>{formatMonth(current.month)}</span>
      </div>
      <div ref={ref} style={{ height: PLOT + LABEL }}>
        {width > 0 && (
          <svg width={width} height={PLOT + LABEL} role="img" aria-label="Income and expense for the last six months" style={{ display: "block" }}>
            <line x1={0} x2={width} y1={PLOT + 0.5} y2={PLOT + 0.5} style={{ stroke: "rgba(255, 255, 255, 0.1)" }} />
            {months.map((m, i) => {
              const center = groupWidth * (i + 0.5);
              const isFocus = i === focus;
              return (
                <g
                  key={m.month}
                  onClick={() => onSelect(m.month)}
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <rect
                    x={i * groupWidth + 2} y={0} width={groupWidth - 4} height={PLOT + LABEL} rx={4}
                    style={{ fill: isFocus ? "rgba(255, 255, 255, 0.1)" : "transparent", transition: "all 0.2s ease-in-out" }}
                  />
                  {series.map((s, j) => (
                    <path
                      key={s.key}
                      d={barPath(j === 0 ? center - 1 - barWidth : center + 1, barWidth, (m[s.key] / max) * (PLOT - 16))}
                      style={{ fill: s.tone }}
                    />
                  ))}
                  <text
                    x={center} y={PLOT + 17} textAnchor="middle"
                    style={{ ...axisText, fill: isFocus ? "var(--default)" : "var(--subdued)" }}
                  >
                    {formatMonth(m.month, { month: "short" }).toUpperCase()}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>
    </div>
  );
};