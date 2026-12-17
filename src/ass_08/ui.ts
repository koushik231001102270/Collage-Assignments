import type React from "react";

export const meta: React.CSSProperties = {
    fontSize: "12px",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    color: "var(--subdued)",
};

export const clampOneLine: React.CSSProperties = {
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
};

export const block: React.CSSProperties = {
    display: "flex", flexDirection: "column", gap: "12px",
};

export const labelRow: React.CSSProperties = {
    display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px",
};

export const chartCard: React.CSSProperties = {
    background: "var(--secondary)", borderRadius: "20px", padding: "14px 18px",
    display: "flex", flexDirection: "column", gap: "12px",
};

export const swatch: React.CSSProperties = {
    width: "12px", height: "12px", borderRadius: "50%", flexShrink: 0,
};

export const pill: React.CSSProperties = {
    font: "inherit", fontSize: "12px", letterSpacing: ".04em", lineHeight: "16px",
    padding: "6px 14px", border: "none", borderRadius: "20px",
    background: "rgba(255, 255, 255, 0.1)", color: "var(--default)",
    transition: "all 0.2s ease-in-out", cursor: "default",
};

export const primary: React.CSSProperties = {
    ...pill, background: "var(--default)", color: "var(--background)",
};

export const emptyCard: React.CSSProperties = {
    background: "var(--secondary)", borderRadius: "20px", padding: "14px 18px",
    fontSize: "16px", color: "var(--subdued)",
};

export const errorText: React.CSSProperties = {
    fontSize: "12px", letterSpacing: ".04em", color: "#ffb4ab",
};

export function field(focused: boolean, borderRadius: string): React.CSSProperties {
    return {
        font: "inherit", fontSize: "16px", padding: "14px 18px",
        border: "none", outline: "none", borderRadius,
        background: focused ? "rgba(255, 255, 255, 0.1)" : "var(--secondary)",
        color: "var(--default)", width: "100%", minWidth: 0,
        userSelect: "text", colorScheme: "dark",
        transition: "all 0.2s ease-in-out",
    };
}