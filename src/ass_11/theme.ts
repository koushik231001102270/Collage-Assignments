import { createTheme } from "@mui/material/styles";
import type { OrderStatus } from "./orders";

// Same values as the tokens in src/index.css. MUI needs real colors, not var(), to build its palette.
const tokens = {
    background: "#0a1f0c",
    secondary: "#162E1A",
    default: "#e6ffe8",
    subdued: "#8ac28d",
    hover: "rgba(255, 255, 255, 0.1)",
};

export const statusColors: Record<OrderStatus, string> = {
    Completed: "#12a594",
    Processing: "#5b8def",
    Pending: "#cf8700",
    Cancelled: "#e5484d",
};

export const chartTooltip = {
    contentStyle: {
        background: "var(--background)", border: "none", borderRadius: "20px",
        padding: "6px 14px", fontSize: "12px", letterSpacing: "0.5px",
    },
    labelStyle: { color: "var(--subdued)" },
    itemStyle: { color: "var(--default)" },
};

export const theme = createTheme({
    palette: {
        mode: "dark",
        primary: { main: tokens.default, contrastText: tokens.background },
        background: { default: tokens.background, paper: tokens.secondary },
        text: { primary: tokens.default, secondary: tokens.subdued },
        divider: tokens.hover,
        action: { hover: tokens.hover, selected: tokens.hover },
        success: { main: statusColors.Completed },
        info: { main: statusColors.Processing },
        warning: { main: statusColors.Pending },
        error: { main: statusColors.Cancelled },
    },
    typography: {
        fontFamily: "GoogleSans, sans-serif",
        fontWeightLight: 400,
        fontWeightRegular: 400,
        fontWeightMedium: 400,
        fontWeightBold: 400,
        body1: { fontSize: "16px", lineHeight: "24px", letterSpacing: ".02em" },
        body2: { fontSize: "12px", lineHeight: "16px", letterSpacing: ".04em" },
        caption: { fontSize: "12px", lineHeight: "16px", letterSpacing: "0.5px" },
        overline: { fontSize: "12px", lineHeight: "16px", letterSpacing: "0.5px", textTransform: "uppercase" },
        button: { fontSize: "12px", lineHeight: "16px", letterSpacing: ".04em", textTransform: "none" },
    },
    components: {
        MuiButtonBase: {
            defaultProps: { disableRipple: true },
            styleOverrides: { root: { cursor: "default" } },
        },
        MuiPaper: {
            defaultProps: { elevation: 0 },
            styleOverrides: { root: { backgroundImage: "none" } },
        },
        MuiButton: {
            defaultProps: { disableElevation: true },
            styleOverrides: {
                root: { borderRadius: "20px", padding: "6px 14px", minWidth: 0, transition: "all 0.2s ease-in-out" },
            },
        },
        MuiFilledInput: {
            defaultProps: { disableUnderline: true, hiddenLabel: true },
            styleOverrides: {
                root: {
                    borderRadius: "20px",
                    backgroundColor: tokens.secondary,
                    transition: "all 0.2s ease-in-out",
                    "&:hover": { backgroundColor: tokens.hover },
                    "&.Mui-focused": { backgroundColor: tokens.hover },
                },
                input: {
                    padding: "14px 18px", fontSize: "16px", lineHeight: "20px",
                    colorScheme: "dark", userSelect: "text",
                },
            },
        },
        MuiMenu: {
            styleOverrides: {
                paper: {
                    backgroundColor: tokens.background, backgroundImage: "none",
                    borderRadius: "20px", boxShadow: "none",
                },
                list: { padding: "6px" },
            },
        },
        MuiMenuItem: {
            styleOverrides: {
                root: {
                    fontSize: "16px", padding: "14px 18px", borderRadius: "20px",
                    "&:hover, &.Mui-selected, &.Mui-selected:hover, &.Mui-focusVisible": { backgroundColor: tokens.hover },
                },
            },
        },
        MuiToggleButtonGroup: {
            styleOverrides: {
                root: {
                    gap: "2px",
                    "& .MuiToggleButtonGroup-grouped": { margin: 0, border: "none", borderRadius: "4px" },
                    "& .MuiToggleButtonGroup-grouped:first-of-type": { borderRadius: "20px 4px 4px 20px" },
                    "& .MuiToggleButtonGroup-grouped:last-of-type": { borderRadius: "4px 20px 20px 4px" },
                },
            },
        },
        MuiToggleButton: {
            styleOverrides: {
                root: {
                    border: "none", padding: "6px 14px",
                    fontSize: "12px", lineHeight: "16px", letterSpacing: ".04em", textTransform: "none",
                    color: tokens.subdued, backgroundColor: tokens.secondary,
                    transition: "all 0.2s ease-in-out",
                    "&:hover": { backgroundColor: tokens.hover },
                    "&.Mui-selected, &.Mui-selected:hover": { color: tokens.default, backgroundColor: tokens.hover },
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: { borderRadius: "20px", height: "24px", fontSize: "12px", letterSpacing: "0.5px" },
            },
        },
    },
});