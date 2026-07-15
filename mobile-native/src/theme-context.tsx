import React, { createContext, useContext } from "react";
import { useColorScheme } from "react-native";
import { darkTheme, lightTheme, type ThemeColors } from "./theme";

const ThemeCtx = createContext<ThemeColors>(lightTheme);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const scheme = useColorScheme();
  const colors = scheme === "dark" ? darkTheme : lightTheme;
  return <ThemeCtx.Provider value={colors}>{children}</ThemeCtx.Provider>;
}

export function useTheme() {
  return useContext(ThemeCtx);
}
