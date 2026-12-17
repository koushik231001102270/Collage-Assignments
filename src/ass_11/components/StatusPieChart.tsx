import React from "react";
import { Box, ButtonBase, Paper, Stack, Typography } from "@mui/material";
import { Pie, PieChart, Tooltip } from "recharts";
import type { OrderStatus, StatusCount, StatusFilter } from "../orders";
import { chartTooltip, statusColors } from "../theme";

interface StatusPieChartProps {
  counts: StatusCount[];
  active: StatusFilter;
  onSelect: (status: OrderStatus) => void;
}

const SIZE = 160;
const hover = "rgba(255, 255, 255, 0.1)";

function getBorderRadius(index: number, totalItems: number) {
  if (totalItems === 1) return "20px";
  if (index === 0) return "20px 20px 4px 4px";
  if (index === totalItems - 1) return "4px 4px 20px 20px";
  return "4px";
}

export const StatusPieChart: React.FC<StatusPieChartProps> = ({ counts, active, onSelect }) => {
  const total = counts.reduce((sum, item) => sum + item.count, 0);

  if (total === 0) {
    return (
      <Paper sx={{ borderRadius: "20px", p: "14px 18px" }}>
        <Typography variant="body1" color="text.secondary">No orders match these filters</Typography>
      </Paper>
    );
  }

  const data = counts
    .filter((item) => item.count > 0)
    .map((item) => ({ ...item, fill: statusColors[item.status] }));
  const rows = counts.length + 1;

  return (
    <Stack sx={{ gap: "2px" }}>
      <Paper sx={{ borderRadius: getBorderRadius(0, rows), p: "14px 18px", display: "flex", justifyContent: "center" }}>
        <Box sx={{ position: "relative", width: SIZE, height: SIZE }}>
          <PieChart width={SIZE} height={SIZE}>
            <Pie
              data={data}
              dataKey="count"
              nameKey="status"
              innerRadius={56}
              outerRadius={80}
              startAngle={90}
              endAngle={-270}
              stroke="var(--secondary)"
              strokeWidth={2}
              isAnimationActive={false}
            />
            <Tooltip
              {...chartTooltip}
              allowEscapeViewBox={{ x: true, y: true }}
              formatter={(value) => `${value} orders`}
            />
          </PieChart>
          <Stack sx={{
            position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", pointerEvents: "none",
          }}>
            <Typography variant="body1" color="text.primary">{total}</Typography>
            <Typography variant="overline" color="text.secondary">Orders</Typography>
          </Stack>
        </Box>
      </Paper>

      {counts.map((item, index) => {
        const selected = active === item.status;
        return (
          <ButtonBase
            key={item.status}
            aria-pressed={selected}
            onClick={() => onSelect(item.status)}
            sx={{
              width: "100%", justifyContent: "flex-start", textAlign: "left",
              display: "flex", alignItems: "center", gap: "16px", p: "14px 18px",
              borderRadius: getBorderRadius(index + 1, rows),
              bgcolor: selected ? hover : "background.paper",
              transition: "all 0.2s ease-in-out",
              "&:hover": { bgcolor: hover },
            }}
          >
            <Box sx={{ width: 12, height: 12, borderRadius: "50%", bgcolor: statusColors[item.status], flexShrink: 0 }} />
            <Typography variant="body1" color="text.primary" sx={{ flex: 1 }}>{item.status}</Typography>
            <Stack sx={{ alignItems: "flex-end", gap: "6px", flexShrink: 0 }}>
              <Typography variant="body1" color="text.primary">{item.count}</Typography>
              <Typography variant="overline" color="text.secondary">
                {Math.round((item.count / total) * 100)}%
              </Typography>
            </Stack>
          </ButtonBase>
        );
      })}
    </Stack>
  );
};