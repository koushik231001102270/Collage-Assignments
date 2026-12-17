import React from "react";
import { formatMonth, shiftMonth } from "../expenses";

interface MonthPickerProps {
  value: string;
  onChange: (value: string) => void;
}

const control: React.CSSProperties = {
  font: "inherit", fontSize: "12px", letterSpacing: ".04em", lineHeight: "16px",
  padding: "6px 14px", border: "none",
  background: "var(--secondary)", color: "var(--subdued)",
  transition: "all 0.2s ease-in-out", cursor: "default",
};

export const MonthPicker: React.FC<MonthPickerProps> = ({ value, onChange }) => {
  return (
    <div role="group" aria-label="Choose month" style={{ display: "flex", gap: "2px" }}>
      <button
        aria-label="Previous month"
        onClick={() => onChange(shiftMonth(value, -1))}
        style={{ ...control, borderRadius: "20px 4px 4px 20px" }}
      >
        ←
      </button>
      <span
        aria-live="polite"
        style={{ ...control, borderRadius: "4px", color: "var(--default)", minWidth: "128px", textAlign: "center" }}
      >
        {formatMonth(value)}
      </span>
      <button
        aria-label="Next month"
        onClick={() => onChange(shiftMonth(value, 1))}
        style={{ ...control, borderRadius: "4px 20px 20px 4px" }}
      >
        →
      </button>
    </div>
  );
};