import React, { useState } from "react";
import { View, TextInput, FlatList, Pressable, Text, ActivityIndicator } from "react-native";
import { X } from "lucide-react-native";
import { useQuery } from "@tanstack/react-query";
import { Screen } from "@/components/Screen";
import { PostCard } from "@/components/PostCard";
import { searchPosts } from "@/lib/queries";
import { useTheme } from "@/theme-context";
import type { RootScreenProps } from "@/navigation/types";

export function SearchScreen({ navigation }: RootScreenProps<"Search">) {
  const c = useTheme();
  const [q, setQ] = useState("");
  const { data, isFetching } = useQuery({
    queryKey: ["search", q],
    queryFn: () => searchPosts(q),
    enabled: q.trim().length > 1,
  });

  return (
    <Screen>
      <View style={{ flexDirection: "row", alignItems: "center", padding: 12, gap: 8 }}>
        <TextInput
          value={q}
          onChangeText={setQ}
          autoFocus
          placeholder="Search articles"
          placeholderTextColor={c.mutedForeground}
          style={{
            flex: 1,
            height: 44,
            paddingHorizontal: 14,
            borderRadius: 12,
            backgroundColor: c.muted,
            color: c.foreground,
            fontSize: 15,
          }}
        />
        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => ({ padding: 8, borderRadius: 999, backgroundColor: pressed ? c.muted : "transparent" })}
        >
          <X color={c.foreground} size={22} />
        </Pressable>
      </View>
      {isFetching ? (
        <ActivityIndicator color={c.foreground} style={{ marginTop: 24 }} />
      ) : (
        <FlatList
          data={data ?? []}
          keyExtractor={(p) => p.id}
          renderItem={({ item }) => <PostCard post={item} />}
          ListEmptyComponent={
            q.trim().length > 1 ? (
              <Text style={{ color: c.mutedForeground, textAlign: "center", padding: 32 }}>
                No matches.
              </Text>
            ) : null
          }
        />
      )}
    </Screen>
  );
}
