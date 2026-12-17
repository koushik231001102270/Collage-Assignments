import React from "react";

interface StepperProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix?: string;
  onChange: (value: number) => void;
}

const segment: React.CSSProperties = {
  font: "inherit", fontSize: "12px", letterSpacing: ".04em", lineHeight: "16px",
  padding: "6px 14px", border: "none",
  background: "var(--secondary)", color: "var(--default)",
  transition: "all 0.2s ease-in-out", cursor: "default",
};

export const Stepper: React.FC<StepperProps> = ({ label, value, min, max, step, suffix = "", onChange }) => {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
      <span style={{ fontSize: "12px", letterSpacing: ".04em", color: "var(--subdued)", opacity: 0.7 }}>{label}</span>
      <div role="group" aria-label={label} style={{ display: "flex", gap: "2px" }}>
        <button
          type="button" aria-label={`Lower ${label.toLowerCase()}`} disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - step))}
          style={{ ...segment, borderRadius: "20px 4px 4px 20px", opacity: value <= min ? 0.7 : 1 }}
        >
          −
        </button>
        <span aria-live="polite" style={{ ...segment, borderRadius: "4px", minWidth: "56px", textAlign: "center" }}>
          {value}{suffix}
        </span>
        <button
          type="button" aria-label={`Raise ${label.toLowerCase()}`} disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + step))}
          style={{ ...segment, borderRadius: "4px 20px 20px 4px", opacity: value >= max ? 0.7 : 1 }}
        >
          +
        </button>
      </div>
    </div>
  );
};