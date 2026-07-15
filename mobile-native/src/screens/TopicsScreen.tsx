import React from "react";
import { FlatList, Pressable, Text, View, StyleSheet, ActivityIndicator } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Screen } from "@/components/Screen";
import { fetchCategories } from "@/lib/queries";
import { useTheme } from "@/theme-context";
import type { RootStackParamList } from "@/navigation/types";

export function TopicsScreen() {
  const c = useTheme();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { data, isLoading } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });

  return (
    <Screen>
      <View style={{ padding: 16 }}>
        <Text style={{ fontSize: 22, fontWeight: "800", color: c.foreground, fontFamily: "Georgia" }}>
          Topics
        </Text>
      </View>
      {isLoading ? (
        <ActivityIndicator color={c.foreground} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={data ?? []}
          keyExtractor={(cat) => cat.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => nav.navigate("Category", { slug: item.slug })}
              style={({ pressed }) => [
                styles.chip,
                { backgroundColor: pressed ? c.muted : c.card, borderColor: c.border },
              ]}
            >
              <Text style={{ color: c.foreground, fontWeight: "600" }}>{item.name}</Text>
              {item.count != null && (
                <Text style={{ color: c.mutedForeground, fontSize: 12 }}>{item.count}</Text>
              )}
            </Pressable>
          )}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 8,
  },
});
