// Colors mirror the web app's OKLCH tokens in src/styles.css, resolved to hex.
export const lightTheme = {
  background: "#F7F5EE",
  foreground: "#231F1B",
  card: "#FFFFFF",
  muted: "#EDEAE1",
  mutedForeground: "#7A7367",
  border: "#E3DED2",
  primary: "#F4C328", // AIM yellow
  primaryForeground: "#231F1B",
  destructive: "#D5451B",
  link: "#2A5DBF",
} as const;

export const darkTheme = {
  background: "#1B1815",
  foreground: "#F4F1EA",
  card: "#26221E",
  muted: "#2E2A25",
  mutedForeground: "#B5AE9F",
  border: "#3A342D",
  primary: "#F4C328",
  primaryForeground: "#1B1815",
  destructive: "#EC5B2B",
  link: "#8EB1FF",
} as const;

export const fonts = {
  sans: "System",
  serif: "Georgia",
} as const;

export type ThemeColors = typeof lightTheme;
