import React from "react";
import { FlatList, RefreshControl, View, Text, ActivityIndicator, Pressable } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Screen } from "@/components/Screen";
import { PostCard } from "@/components/PostCard";
import { fetchLatestPosts } from "@/lib/queries";
import { useTheme } from "@/theme-context";
import type { RootStackParamList } from "@/navigation/types";

export function HomeScreen() {
  const c = useTheme();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ["latest", 30],
    queryFn: () => fetchLatestPosts(30),
  });

  return (
    <Screen>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderBottomWidth: StyleSheet_hair(),
          borderBottomColor: c.border,
        }}
      >
        <Text style={{ fontSize: 20, fontWeight: "800", color: c.foreground, letterSpacing: -0.3 }}>
          AIM <Text style={{ color: c.mutedForeground, fontWeight: "500" }}>Mobile</Text>
        </Text>
        <Pressable
          onPress={() => nav.navigate("Search")}
          style={({ pressed }) => ({
            padding: 8,
            borderRadius: 999,
            backgroundColor: pressed ? c.muted : "transparent",
          })}
        >
          <Search color={c.foreground} size={20} />
        </Pressable>
      </View>

      {isLoading ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator color={c.foreground} />
        </View>
      ) : (
        <FlatList
          data={data ?? []}
          keyExtractor={(p) => p.id}
          renderItem={({ item }) => <PostCard post={item} />}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={c.foreground} />
          }
          ListEmptyComponent={
            <View style={{ padding: 40, alignItems: "center" }}>
              <Text style={{ color: c.mutedForeground }}>No stories available.</Text>
            </View>
          }
        />
      )}
    </Screen>
  );
}

// Tiny helper to keep hairline width without importing StyleSheet at top.
function StyleSheet_hair() {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require("react-native").StyleSheet.hairlineWidth;
}
