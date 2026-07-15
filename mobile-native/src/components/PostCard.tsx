import React from "react";
import { Pressable, Text, View, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTheme } from "@/theme-context";
import type { Post } from "@/lib/queries";
import type { RootStackParamList } from "@/navigation/types";

function timeAgo(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)}d ago`;
  return d.toLocaleDateString();
}

export function PostCard({ post }: { post: Post }) {
  const c = useTheme();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  if (!post.slug) return null;
  return (
    <Pressable
      onPress={() => nav.navigate("Article", { slug: post.slug! })}
      style={({ pressed }) => [
        styles.row,
        { borderBottomColor: c.border, backgroundColor: pressed ? c.muted : "transparent" },
      ]}
    >
      <View style={{ flex: 1, paddingRight: 12 }}>
        <Text
          numberOfLines={3}
          style={{ fontFamily: "Georgia", fontSize: 16, fontWeight: "700", color: c.foreground, lineHeight: 22 }}
        >
          {post.title}
        </Text>
        <Text style={{ marginTop: 8, fontSize: 12, color: c.mutedForeground }}>
          {timeAgo(post.published_at ?? post.created_at)}
          {post.read_time ? ` · ${post.read_time}` : ""}
        </Text>
      </View>
      {post.image_url && (
        <Image
          source={{ uri: post.image_url }}
          style={{ width: 96, height: 96, borderRadius: 10, backgroundColor: c.muted }}
          contentFit="cover"
          transition={150}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
  },
});
