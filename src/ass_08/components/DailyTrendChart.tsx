import React, { useState } from "react";
import { formatMoney, formatMonth } from "../expenses";
import { chartCard, emptyCard, meta } from "../ui";
import { useWidth } from "../useWidth";

interface DailyTrendChartProps {
  days: number[];
  month: string;
}

const PLOT = 120;
const LABEL = 24;
const INSET = 6;

const axisText: React.CSSProperties = {
  fontSize: "12px", letterSpacing: "0.5px", fill: "var(--subdued)",
};

export const DailyTrendChart: React.FC<DailyTrendChartProps> = ({ days, month }) => {
  const [ref, width] = useWidth();
  const [hovered, setHovered] = useState<number | null>(null);

  const total = days.reduce((sum, value) => sum + value, 0);
  if (total === 0) return <div style={emptyCard}>No spending recorded</div>;

  const active = hovered !== null && hovered < days.length ? hovered : null;
  const max = Math.max(...days);
  const step = days.length > 1 ? (width - INSET * 2) / (days.length - 1) : 0;
  const x = (day: number) => (days.length > 1 ? INSET + day * step : width / 2);
  const y = (value: number) => PLOT - (value / max) * (PLOT - 16);
  const line = days.map((value, day) => `${day === 0 ? "M" : "L"} ${x(day)} ${y(value)}`).join(" ");
  const shortMonth = formatMonth(month, { month: "short" }).toUpperCase();

  const handleMove = (event: React.MouseEvent<SVGSVGElement>) => {
    if (!step) return setHovered(0);
    const left = event.currentTarget.getBoundingClientRect().left;
    const day = Math.round((event.clientX - left - INSET) / step);
    setHovered(Math.min(days.length - 1, Math.max(0, day)));
  };

  return (
    <div style={chartCard}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px" }}>
        <span style={meta}>{active === null ? "Total" : `${active + 1} ${shortMonth}`}</span>
        <span style={{ fontSize: "16px", color: "var(--default)", whiteSpace: "nowrap" }}>
          {formatMoney(active === null ? total : days[active])}
        </span>
      </div>
      <div ref={ref} style={{ height: PLOT + LABEL }}>
        {width > 0 && (
          <svg
            width={width} height={PLOT + LABEL} role="img"
            aria-label={`Daily spending in ${formatMonth(month)}`}
            onMouseMove={handleMove} onMouseLeave={() => setHovered(null)}
            style={{ display: "block" }}
          >
            <rect width={width} height={PLOT + LABEL} style={{ fill: "transparent" }} />
            <line x1={0} x2={width} y1={PLOT + 0.5} y2={PLOT + 0.5} style={{ stroke: "rgba(255, 255, 255, 0.1)" }} />
            {active !== null && (
              <line x1={x(active)} x2={x(active)} y1={0} y2={PLOT} style={{ stroke: "rgba(255, 255, 255, 0.1)" }} />
            )}
            <path
              d={line}
              style={{ fill: "none", stroke: "var(--default)", strokeWidth: 2, strokeLinejoin: "round", strokeLinecap: "round" }}
            />
            {active !== null && (
              <circle
                cx={x(active)} cy={y(days[active])} r={4}
                style={{ fill: "var(--default)", stroke: "var(--secondary)", strokeWidth: 2 }}
              />
            )}
            <text x={x(0)} y={PLOT + 17} textAnchor="start" style={axisText}>1 {shortMonth}</text>
            <text x={x(days.length - 1)} y={PLOT + 17} textAnchor="end" style={axisText}>{days.length} {shortMonth}</text>
          </svg>
        )}
      </div>
    </div>
  );
};