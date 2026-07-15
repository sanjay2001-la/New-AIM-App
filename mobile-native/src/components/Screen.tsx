import React from "react";
import { View, StyleSheet } from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";
import { useTheme } from "@/theme-context";

export function Screen({
  children,
  edges = ["top"],
}: {
  children: React.ReactNode;
  edges?: Edge[];
}) {
  const c = useTheme();
  return (
    <SafeAreaView edges={edges} style={[styles.root, { backgroundColor: c.background }]}>
      <View style={{ flex: 1 }}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
