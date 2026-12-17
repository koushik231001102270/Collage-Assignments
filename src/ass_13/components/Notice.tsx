import React from "react";
import { emptyCard, errorText, pill } from "../ui";

interface NoticeProps {
  message: string;
  detail?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const Notice: React.FC<NoticeProps> = ({ message, detail, actionLabel, onAction }) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <div role="status" style={{
        ...emptyCard, display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px",
      }}>
        <span>{message}</span>
        {actionLabel && onAction && (
          <button type="button" onClick={onAction} style={{ ...pill, flexShrink: 0 }}>{actionLabel}</button>
        )}
      </div>
      {detail && <span role="alert" style={errorText}>{detail}</span>}
    </div>
  );
};