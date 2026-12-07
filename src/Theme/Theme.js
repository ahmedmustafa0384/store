export const palette = {
  light: {
    background: "#F8FAFC", surface: "#FFFFFF", text: "#1E293B", textSecondary: "#475569",
    secondary: "#1E293B", accent: "#8C4A2F", accentHover: "#713B27", accentSoft: "#F5E8E1", accentContrast: "#FFFFFF",
    border: "#E2E8F0", success: "#15803D", warning: "#B45309", danger: "#B42318", info: "#0369A1",
  },
  dark: {
    background: "#0F172A", surface: "#1E293B", text: "#F8FAFC", textSecondary: "#CBD5E1",
    secondary: "#1E293B", accent: "#D19A78", accentHover: "#E0B08D", accentSoft: "#49372F", accentContrast: "#1E293B",
    border: "#334155", success: "#4ADE80", warning: "#FBBF24", danger: "#F87171", info: "#38BDF8",
  },
};

const themeColors = {
  primary: { main: "var(--color-accent)", dark: "var(--color-accent-hover)", light: "var(--color-accent-light)" },
  text: { primary: "var(--color-text-primary)", secondary: "var(--color-text-secondary)" },
  background: { paper: "var(--color-surface)", default: "var(--color-background)" },
  shadow: "var(--color-shadow)", overlay: "var(--color-overlay-soft)",
  border: "var(--color-border)", divider: "var(--color-border)",
  secondary: "var(--color-secondary)",
  success: "var(--color-success)", warning: "var(--color-warning)", error: "var(--color-danger)",
};

export const lightTheme = { colors: themeColors };
export const darkTheme = { colors: themeColors };

export const getTheme = (isDarkMode) => isDarkMode ? darkTheme : lightTheme;

export default lightTheme;
