import React from "react";
import { Paper, Stack, Typography } from "@mui/material";
import { formatDay, formatMoney } from "../orders";
import type { Order, OrderStatus } from "../orders";
import { StatusChip } from "./StatusChip";

interface RecentOrdersProps {
  orders: Order[];
}

interface OrderRowProps {
  id: string;
  customer: string;
  product: string;
  quantity: number;
  date: string;
  amount: number;
  status: OrderStatus;
  index: number;
  total: number;
}

function getBorderRadius(index: number, totalItems: number) {
  if (totalItems === 1) return "20px";
  if (index === 0) return "20px 20px 4px 4px";
  if (index === totalItems - 1) return "4px 4px 20px 20px";
  return "4px";
}

const OrderRow: React.FC<OrderRowProps> = ({
  id, customer, product, quantity, date, amount, status, index, total,
}) => (
  <Paper sx={{
    borderRadius: getBorderRadius(index, total),
    p: "14px 18px", display: "flex", alignItems: "center", gap: "16px",
    transition: "all 0.2s ease-in-out",
    "&:hover": { bgcolor: "rgba(255, 255, 255, 0.1)" },
  }}>
    <Stack sx={{ flex: 1, minWidth: 0, gap: "6px" }}>
      <Typography variant="body1" color="text.primary" noWrap>{customer}</Typography>
      <Typography variant="caption" color="text.secondary" noWrap sx={{ opacity: 0.7 }}>
        {id}&nbsp;·&nbsp;{product} × {quantity}&nbsp;·&nbsp;{formatDay(date)}
      </Typography>
    </Stack>
    <Stack sx={{ alignItems: "flex-end", gap: "6px", flexShrink: 0 }}>
      <Typography variant="body1" color="text.primary" sx={{ whiteSpace: "nowrap" }}>{formatMoney(amount)}</Typography>
      <StatusChip status={status} />
    </Stack>
  </Paper>
);

export const RecentOrders: React.FC<RecentOrdersProps> = ({ orders }) => {
  if (orders.length === 0) {
    return (
      <Paper sx={{ borderRadius: "20px", p: "14px 18px" }}>
        <Typography variant="body1" color="text.secondary">No orders match these filters</Typography>
      </Paper>
    );
  }

  return (
    <Stack sx={{ gap: "2px" }}>
      {orders.map((order, index) => (
        <OrderRow
          key={order.id}
          id={order.id}
          customer={order.customer}
          product={order.product}
          quantity={order.quantity}
          date={order.date}
          amount={order.amount}
          status={order.status}
          index={index}
          total={orders.length}
        />
      ))}
    </Stack>
  );
};