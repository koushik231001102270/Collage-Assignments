import type React from "react";

export const inputClass = "movie-input";
export const placeholderCss = `.${inputClass}::placeholder{color:var(--subdued);opacity:.7}`;

export const meta: React.CSSProperties = {
    fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.5px", color: "var(--subdued)",
};

export const hint: React.CSSProperties = {
    fontSize: "12px", letterSpacing: ".04em", lineHeight: "16px", color: "var(--subdued)", opacity: 0.7,
};

export const optionLabel: React.CSSProperties = {
    fontSize: "12px", letterSpacing: ".04em", color: "var(--subdued)", opacity: 0.7,
};

export const bodyText: React.CSSProperties = { fontSize: "16px", color: "var(--default)" };

export const detailText: React.CSSProperties = {
    fontSize: "12px", letterSpacing: "0.5px", color: "var(--subdued)", opacity: 0.7,
};

export const clampOneLine: React.CSSProperties = {
    whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
};

export const block: React.CSSProperties = { display: "flex", flexDirection: "column", gap: "12px" };
export const stack: React.CSSProperties = { display: "flex", flexDirection: "column", gap: "2px" };

export const card: React.CSSProperties = {
    background: "var(--secondary)", padding: "14px 18px", display: "flex", flexDirection: "column", gap: "6px",
};

export const avatar: React.CSSProperties = {
    width: "44px", height: "44px", flexShrink: 0, borderRadius: "50%", overflow: "hidden",
    border: "1px solid var(--border)", background: "var(--background)",
    display: "flex", alignItems: "center", justifyContent: "center", ...meta,
};

export const pill: React.CSSProperties = {
    font: "inherit", fontSize: "12px", letterSpacing: ".04em", lineHeight: "16px",
    padding: "6px 14px", border: "none", borderRadius: "20px",
    background: "rgba(255, 255, 255, 0.1)", color: "var(--default)", textDecoration: "none",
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

export const backLink: React.CSSProperties = {
    fontSize: "12px", letterSpacing: ".04em", lineHeight: "16px", cursor: "default", alignSelf: "flex-start",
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