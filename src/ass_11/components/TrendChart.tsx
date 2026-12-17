import React from "react";
import { Paper, Stack, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Title } from "../../components/Title";
import { formatCompact, formatDay, formatMoney } from "../orders";
import type { Metric, TrendPoint } from "../orders";
import { chartTooltip } from "../theme";

interface TrendChartProps {
  points: TrendPoint[];
  metric: Metric;
  onMetricChange: (metric: Metric) => void;
}

const axisTick = { fontSize: 12, fill: "var(--subdued)" };

export const TrendChart: React.FC<TrendChartProps> = ({ points, metric, onMetricChange }) => {
  const isRevenue = metric === "revenue";
  const format = (value: number) => (isRevenue ? formatMoney(value) : `${value.toLocaleString("en-IN")} units`);
  const total = points.reduce((sum, point) => sum + point[metric], 0);

  return (
    <Stack sx={{ gap: "12px" }}>
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
        <Title>Revenue / sales trend</Title>
        <ToggleButtonGroup
          exclusive
          size="small"
          aria-label="Trend metric"
          value={metric}
          onChange={(_, value: Metric | null) => value && onMetricChange(value)}
        >
          <ToggleButton value="revenue">Revenue</ToggleButton>
          <ToggleButton value="sales">Sales</ToggleButton>
        </ToggleButtonGroup>
      </Stack>

      <Paper sx={{ borderRadius: "20px", p: "14px 18px", display: "flex", flexDirection: "column", gap: "12px", minWidth: 0 }}>
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", gap: "16px" }}>
          <Typography variant="overline" color="text.secondary">
            {isRevenue ? "Revenue" : "Units sold"} in range
          </Typography>
          <Typography variant="body1" color="text.primary" sx={{ whiteSpace: "nowrap" }}>{format(total)}</Typography>
        </Stack>

        {points.length === 0 ? (
          <Typography variant="body1" color="text.secondary">No data for this date range</Typography>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={points} margin={{ top: 6, right: 6, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke="rgba(255, 255, 255, 0.1)" />
              <XAxis
                dataKey="date" tickFormatter={formatDay} tick={axisTick}
                axisLine={false} tickLine={false} minTickGap={24}
              />
              <YAxis
                width={48} tick={axisTick} axisLine={false} tickLine={false}
                tickFormatter={(value: number) => (isRevenue ? `₹${formatCompact(value)}` : formatCompact(value))}
              />
              <Tooltip
                {...chartTooltip}
                cursor={{ stroke: "rgba(255, 255, 255, 0.1)" }}
                labelFormatter={(label) => formatDay(String(label))}
                formatter={(value) => [format(Number(value)), isRevenue ? "Revenue" : "Sales"]}
              />
              <Line
                type="monotone"
                dataKey={metric}
                stroke="var(--default)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: "var(--default)", stroke: "var(--secondary)", strokeWidth: 2 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </Paper>
    </Stack>
  );
};