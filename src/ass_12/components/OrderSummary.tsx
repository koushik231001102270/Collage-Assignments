import React from "react";
import { TAX_RATE, formatMoney } from "../pricing";
import type { Totals } from "../types";
import { meta } from "../ui";

interface OrderSummaryProps {
  totals: Totals;
  coupon: string | null;
  children?: React.ReactNode;
}

export const OrderSummary: React.FC<OrderSummaryProps> = ({ totals, coupon, children }) => {
  const rows: [string, string][] = [
    ["Subtotal", formatMoney(totals.subtotal)],
    [coupon ? `Discount · ${coupon}` : "Discount", "−" + formatMoney(totals.discount)],
    [`Tax ${Math.round(TAX_RATE * 100)}%`, formatMoney(totals.tax)],
  ];

  return (
    <div style={{
      background: "var(--secondary)", borderRadius: "20px", padding: "14px 18px",
      display: "flex", flexDirection: "column", gap: "12px",
    }}>
      {rows.map(([label, value]) => (
        <div key={label} style={{ display: "flex", justifyContent: "space-between", gap: "16px" }}>
          <span style={meta}>{label}</span>
          <span style={{ fontSize: "12px", letterSpacing: "0.5px", color: "var(--default)", opacity: 0.7 }}>{value}</span>
        </div>
      ))}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px" }}>
        <span style={meta}>Total</span>
        <span style={{ fontSize: "16px", color: "var(--default)" }}>{formatMoney(totals.total)}</span>
      </div>
      {children}
    </div>
  );
};