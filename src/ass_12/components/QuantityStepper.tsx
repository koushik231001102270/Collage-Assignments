import React from "react";

interface QuantityStepperProps {
  label: string;
  value: number;
  max: number;
  min?: number;
  onChange: (value: number) => void;
}

const segment: React.CSSProperties = {
  font: "inherit", fontSize: "12px", letterSpacing: ".04em", lineHeight: "16px",
  padding: "6px 14px", border: "none",
  background: "rgba(255, 255, 255, 0.1)", color: "var(--default)",
  transition: "all 0.2s ease-in-out", cursor: "default",
};

export const QuantityStepper: React.FC<QuantityStepperProps> = ({ label, value, max, min = 1, onChange }) => {
  return (
    <div role="group" aria-label={label} style={{ display: "flex", gap: "2px" }}>
      <button
        type="button" aria-label="Decrease quantity" disabled={value <= min}
        onClick={() => onChange(value - 1)}
        style={{ ...segment, borderRadius: "20px 4px 4px 20px", opacity: value <= min ? 0.7 : 1 }}
      >
        −
      </button>
      <span aria-live="polite" style={{ ...segment, borderRadius: "4px", minWidth: "40px", textAlign: "center" }}>
        {value}
      </span>
      <button
        type="button" aria-label="Increase quantity" disabled={value >= max}
        onClick={() => onChange(value + 1)}
        style={{ ...segment, borderRadius: "4px 20px 20px 4px", opacity: value >= max ? 0.7 : 1 }}
      >
        +
      </button>
    </div>
  );
};