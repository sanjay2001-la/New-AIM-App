import React from "react";
import { View, Text, FlatList, ActivityIndicator, Pressable } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { PostCard } from "@/components/PostCard";
import { fetchPostsByCategorySlug } from "@/lib/queries";
import { useTheme } from "@/theme-context";
import type { RootScreenProps } from "@/navigation/types";

export function CategoryScreen({ route, navigation }: RootScreenProps<"Category">) {
  const c = useTheme();
  const { slug } = route.params;
  const { data, isLoading } = useQuery({
    queryKey: ["category", slug],
    queryFn: () => fetchPostsByCategorySlug(slug),
  });

  return (
    <Screen>
      <View style={{ flexDirection: "row", alignItems: "center", padding: 12, gap: 8 }}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => ({
            padding: 8,
            borderRadius: 999,
            backgroundColor: pressed ? c.muted : "transparent",
          })}
        >
          <ArrowLeft color={c.foreground} size={22} />
        </Pressable>
        <Text style={{ fontSize: 18, fontWeight: "700", color: c.foreground }}>
          {data?.category?.name ?? "Topic"}
        </Text>
      </View>
      {isLoading ? (
        <ActivityIndicator color={c.foreground} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={data?.posts ?? []}
          keyExtractor={(p) => p.id}
          renderItem={({ item }) => <PostCard post={item} />}
          ListEmptyComponent={
            <Text style={{ color: c.mutedForeground, textAlign: "center", padding: 32 }}>
              No stories yet.
            </Text>
          }
        />
      )}
    </Screen>
  );
}
