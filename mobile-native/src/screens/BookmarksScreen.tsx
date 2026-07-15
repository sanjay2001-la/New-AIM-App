import React from "react";
import { View, Text, FlatList, ActivityIndicator, Pressable } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Screen } from "@/components/Screen";
import { PostCard } from "@/components/PostCard";
import { useAuth } from "@/hooks/useAuth";
import { fetchBookmarks } from "@/lib/bookmarks";
import { fetchPostsByIds } from "@/lib/queries";
import { useTheme } from "@/theme-context";
import type { RootStackParamList } from "@/navigation/types";

export function BookmarksScreen() {
  const c = useTheme();
  const { user, loading } = useAuth();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const bookmarksQuery = useQuery({
    queryKey: ["bookmarks", user?.id],
    queryFn: () => fetchBookmarks(user!.id),
    enabled: !!user,
  });

  const postsQuery = useQuery({
    queryKey: ["bookmark-posts", (bookmarksQuery.data ?? []).map((b) => b.post_id).join(",")],
    queryFn: () => fetchPostsByIds((bookmarksQuery.data ?? []).map((b) => b.post_id)),
    enabled: !!bookmarksQuery.data,
  });

  if (loading) return <Screen><ActivityIndicator color={c.foreground} style={{ marginTop: 40 }} /></Screen>;

  if (!user) {
    return (
      <Screen>
        <View style={{ padding: 32, alignItems: "center" }}>
          <Text style={{ fontFamily: "Georgia", fontSize: 20, fontWeight: "700", color: c.foreground }}>
            Sign in to save articles
          </Text>
          <Text style={{ color: c.mutedForeground, marginTop: 8, textAlign: "center" }}>
            Your saved articles sync with Analytics India Magazine.
          </Text>
          <Pressable
            onPress={() => nav.navigate("Login")}
            style={({ pressed }) => ({
              marginTop: 20,
              paddingHorizontal: 24,
              paddingVertical: 12,
              borderRadius: 999,
              backgroundColor: c.primary,
              opacity: pressed ? 0.9 : 1,
            })}
          >
            <Text style={{ color: c.primaryForeground, fontWeight: "700" }}>Sign in</Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={{ padding: 16 }}>
        <Text style={{ fontSize: 22, fontWeight: "800", fontFamily: "Georgia", color: c.foreground }}>
          Saved
        </Text>
      </View>
      {postsQuery.isLoading ? (
        <ActivityIndicator color={c.foreground} />
      ) : (
        <FlatList
          data={postsQuery.data ?? []}
          keyExtractor={(p) => p.id}
          renderItem={({ item }) => <PostCard post={item} />}
          ListEmptyComponent={
            <Text style={{ color: c.mutedForeground, textAlign: "center", padding: 32 }}>
              No saved articles yet.
            </Text>
          }
        />
      )}
    </Screen>
  );
}
