import React, { useState } from "react";
import { formatPercent, initials, isBelow } from "../attendance";
import { avatar, bodyText, clampOneLine, detailText, errorText, hint, meta, pill } from "../ui";

interface StudentCardProps {
  id: string;
  rollNo: string;
  name: string;
  department: string;
  semester: number;
  section: string;
  email: string;
  percent: number | null;
  threshold: number;
  index: number;
  total: number;
  busy: boolean;
  onDelete: () => void;
}

function getBorderRadius(index: number, totalItems: number) {
  if (totalItems === 1) return "20px";
  if (index === 0) return "20px 20px 4px 4px";
  if (index === totalItems - 1) return "4px 4px 20px 20px";
  return "4px";
}

export const StudentCard: React.FC<StudentCardProps> = ({
  id, rollNo, name, department, semester, section, email, percent, threshold, index, total, busy, onDelete,
}) => {
  const [confirming, setConfirming] = useState(false);
  const below = isBelow(percent, threshold);

  return (
    <div style={{
      background: "var(--secondary)", borderRadius: getBorderRadius(index, total),
      padding: "14px 18px", display: "flex", flexDirection: "column", gap: "12px",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <div style={avatar}>{initials(name)}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px", minWidth: 0, flex: 1 }}>
          <span style={{ ...bodyText, ...clampOneLine }}>{name}</span>
          <span style={{ ...detailText, ...clampOneLine }}>
            {rollNo}&nbsp;·&nbsp;{department}&nbsp;·&nbsp;Sem {semester}&nbsp;·&nbsp;Sec {section}
          </span>
          <span style={{ ...detailText, ...clampOneLine, userSelect: "text" }}>{email}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px", flexShrink: 0 }}>
          <span style={bodyText}>{formatPercent(percent)}</span>
          <span style={below ? errorText : meta}>
            {percent === null ? "No classes" : below ? `Below ${threshold}%` : "Attendance"}
          </span>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
        {confirming ? (
          <>
            <span style={hint}>Delete {name}?</span>
            <button type="button" onClick={() => setConfirming(false)} disabled={busy} style={pill}>Cancel</button>
            <button type="button" onClick={onDelete} disabled={busy} style={pill}>{busy ? "Deleting…" : "Delete"}</button>
          </>
        ) : (
          <>
            <a href={`#/students/${encodeURIComponent(id)}/edit`} style={pill}>Edit</a>
            <button type="button" onClick={() => setConfirming(true)} style={pill}>Delete</button>
          </>
        )}
      </div>
    </div>
  );
};