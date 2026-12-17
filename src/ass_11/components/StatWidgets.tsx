import React from "react";
import { Paper, Stack, Typography } from "@mui/material";
import { formatMoney } from "../orders";

interface StatWidgetsProps {
  revenue: number;
  average: number;
  units: number;
  orders: number;
  completed: number;
  cancelled: number;
  customers: number;
  returning: number;
}

function getBorderRadius(index: number, totalItems: number) {
  if (totalItems === 1) return "20px";
  if (index === 0) return "20px 20px 4px 4px";
  if (index === totalItems - 1) return "4px 4px 20px 20px";
  return "4px";
}

export const StatWidgets: React.FC<StatWidgetsProps> = ({
  revenue, average, units, orders, completed, cancelled, customers, returning,
}) => {
  const widgets: [string, string, string][] = [
    ["Revenue", `Avg ${formatMoney(average)} per order`, formatMoney(revenue)],
    ["Sales", "Units sold, excluding cancelled", units.toLocaleString("en-IN")],
    ["Orders", `${completed} completed · ${cancelled} cancelled`, orders.toLocaleString("en-IN")],
    ["Customers", `${returning} returning`, customers.toLocaleString("en-IN")],
  ];

  return (
    <Stack sx={{ gap: "2px" }}>
      {widgets.map(([label, note, value], index) => (
        <Paper
          key={label}
          sx={{
            borderRadius: getBorderRadius(index, widgets.length),
            p: "14px 18px", display: "flex", alignItems: "center", gap: "16px",
            transition: "all 0.2s ease-in-out",
            "&:hover": { bgcolor: "rgba(255, 255, 255, 0.1)" },
          }}
        >
          <Stack sx={{ flex: 1, minWidth: 0, gap: "6px" }}>
            <Typography variant="body1" color="text.primary" noWrap>{label}</Typography>
            <Typography variant="caption" color="text.secondary" noWrap sx={{ opacity: 0.7 }}>{note}</Typography>
          </Stack>
          <Typography variant="body1" color="text.primary" sx={{ whiteSpace: "nowrap" }}>{value}</Typography>
        </Paper>
      ))}
    </Stack>
  );
};