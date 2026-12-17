import React from "react";
import { STATUSES, initials, statusLabels } from "../attendance";
import type { Status } from "../types";
import { avatar, bodyText, clampOneLine, detailText } from "../ui";

interface MarkRowProps {
  name: string;
  rollNo: string;
  status?: Status;
  index: number;
  total: number;
  disabled: boolean;
  onMark: (status: Status) => void;
}

function getBorderRadius(index: number, totalItems: number) {
  if (totalItems === 1) return "20px";
  if (index === 0) return "20px 20px 4px 4px";
  if (index === totalItems - 1) return "4px 4px 20px 20px";
  return "4px";
}

function getOptionRadius(index: number, totalItems: number) {
  if (index === 0) return "20px 4px 4px 20px";
  if (index === totalItems - 1) return "4px 20px 20px 4px";
  return "4px";
}

export const MarkRow: React.FC<MarkRowProps> = ({ name, rollNo, status, index, total, disabled, onMark }) => {
  return (
    <div style={{
      background: "var(--secondary)", borderRadius: getBorderRadius(index, total), padding: "14px 18px",
      display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px 16px",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "16px", flex: "1 1 200px", minWidth: 0 }}>
        <div style={avatar}>{initials(name)}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px", minWidth: 0 }}>
          <span style={{ ...bodyText, ...clampOneLine }}>{name}</span>
          <span style={{ ...detailText, ...clampOneLine }}>
            {rollNo}&nbsp;·&nbsp;{status ? statusLabels[status] : "Not marked"}
          </span>
        </div>
      </div>
      <div role="radiogroup" aria-label={`Attendance for ${name}`} style={{ display: "flex", gap: "2px" }}>
        {STATUSES.map((option, optionIndex) => {
          const active = option === status;
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={statusLabels[option]}
              disabled={disabled}
              onClick={() => onMark(option)}
              style={{
                font: "inherit", fontSize: "12px", letterSpacing: ".04em", lineHeight: "16px",
                padding: "6px 12px", minWidth: "40px", border: "none",
                borderRadius: getOptionRadius(optionIndex, STATUSES.length),
                background: active ? "rgba(255, 255, 255, 0.1)" : "var(--background)",
                color: active ? "var(--default)" : "var(--subdued)",
                transition: "all 0.2s ease-in-out", cursor: "default",
              }}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
};