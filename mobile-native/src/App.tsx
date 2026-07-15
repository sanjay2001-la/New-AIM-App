import React from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer, DefaultTheme, DarkTheme } from "@react-navigation/native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useColorScheme } from "react-native";
import { ThemeProvider } from "./theme-context";
import { RootNavigator } from "./navigation/RootNavigator";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, retry: 1 } },
});

const linking = {
  prefixes: ["aimmobile://", "https://analyticsindiamag.com"],
  config: {
    screens: {
      Tabs: { screens: { Home: "" } },
      Article: "article/:slug",
      Category: "category/:slug",
      Event: "events/:slug",
      Login: "login",
      Subscribe: "subscribe",
      Search: "search",
      AuthCallback: "auth-callback",
    },
  },
};

export default function App() {
  const scheme = useColorScheme();
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <NavigationContainer
              linking={linking}
              theme={scheme === "dark" ? DarkTheme : DefaultTheme}
            >
              <StatusBar style="auto" />
              <RootNavigator />
            </NavigationContainer>
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
