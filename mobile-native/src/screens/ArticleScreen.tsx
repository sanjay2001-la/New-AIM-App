import React from "react";
import { ScrollView, View, Text, ActivityIndicator, Pressable, useWindowDimensions, Share } from "react-native";
import { Image } from "expo-image";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import RenderHTML from "react-native-render-html";
import { ArrowLeft, Bookmark, BookmarkCheck, Share2 } from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { Paywall } from "@/components/Paywall";
import { fetchPostBySlug } from "@/lib/queries";
import { addBookmark, removeBookmark, isBookmarked } from "@/lib/bookmarks";
import { useAuth } from "@/hooks/useAuth";
import { usePaywall } from "@/hooks/usePaywall";
import { useTheme } from "@/theme-context";
import type { RootScreenProps } from "@/navigation/types";

export function ArticleScreen({ route, navigation }: RootScreenProps<"Article">) {
  const c = useTheme();
  const { slug } = route.params;
  const { width } = useWindowDimensions();
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data: post, isLoading } = useQuery({
    queryKey: ["post", slug],
    queryFn: () => fetchPostBySlug(slug),
  });

  const paywall = usePaywall(post?.id);

  const bookmarked = useQuery({
    queryKey: ["bookmark", user?.id, post?.id],
    queryFn: () => isBookmarked(user!.id, post!.id),
    enabled: !!user && !!post?.id,
  });

  const toggle = useMutation({
    mutationFn: async () => {
      if (!user || !post) return;
      if (bookmarked.data) await removeBookmark(user.id, post.id);
      else await addBookmark(user.id, post.id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["bookmark", user?.id, post?.id] });
      qc.invalidateQueries({ queryKey: ["bookmarks", user?.id] });
    },
  });

  if (isLoading) {
    return (
      <Screen>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator color={c.foreground} />
        </View>
      </Screen>
    );
  }

  if (!post) {
    return (
      <Screen>
        <View style={{ padding: 40, alignItems: "center" }}>
          <Text style={{ color: c.mutedForeground }}>Article not found.</Text>
        </View>
      </Screen>
    );
  }

  const published = post.published_at ?? post.created_at;
  const dateStr = published
    ? new Date(published).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })
    : "";

  const onShare = () => {
    Share.share({
      title: post.title,
      url: `https://analyticsindiamag.com/${post.slug ?? ""}`,
      message: `${post.title}\nhttps://analyticsindiamag.com/${post.slug ?? ""}`,
    });
  };

  return (
    <Screen>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 8,
          paddingVertical: 6,
          borderBottomWidth: 1,
          borderBottomColor: c.border,
        }}
      >
        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => ({ padding: 10, borderRadius: 999, backgroundColor: pressed ? c.muted : "transparent" })}
        >
          <ArrowLeft color={c.foreground} size={22} />
        </Pressable>
        <View style={{ flexDirection: "row" }}>
          <Pressable
            onPress={onShare}
            style={({ pressed }) => ({ padding: 10, borderRadius: 999, backgroundColor: pressed ? c.muted : "transparent" })}
          >
            <Share2 color={c.foreground} size={22} />
          </Pressable>
          <Pressable
            onPress={() => {
              if (!user) { navigation.navigate("Login", { redirect: "back" }); return; }
              toggle.mutate();
            }}
            style={({ pressed }) => ({ padding: 10, borderRadius: 999, backgroundColor: pressed ? c.muted : "transparent" })}
          >
            {bookmarked.data ? (
              <BookmarkCheck color={c.primary} size={22} fill={c.primary} />
            ) : (
              <Bookmark color={c.foreground} size={22} />
            )}
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {post.image_url && (
          <Image
            source={{ uri: post.image_url }}
            style={{ width: "100%", aspectRatio: 16 / 10, backgroundColor: c.muted }}
            contentFit="cover"
          />
        )}
        <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
          {post.category && (
            <Text
              style={{
                alignSelf: "flex-start",
                fontSize: 11,
                fontWeight: "800",
                letterSpacing: 1,
                color: c.primaryForeground,
                backgroundColor: c.primary,
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 4,
                marginBottom: 12,
                textTransform: "uppercase",
              }}
            >
              {post.category.name}
            </Text>
          )}
          <Text style={{ fontFamily: "Georgia", fontSize: 26, fontWeight: "800", color: c.foreground, lineHeight: 32 }}>
            {post.title}
          </Text>
          {!!post.excerpt && (
            <Text style={{ marginTop: 12, fontSize: 16, color: c.mutedForeground, lineHeight: 24 }}>
              {post.excerpt}
            </Text>
          )}
          <View
            style={{
              marginTop: 16,
              paddingVertical: 12,
              borderTopWidth: 1,
              borderBottomWidth: 1,
              borderColor: c.border,
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
            }}
          >
            {post.author?.image_url ? (
              <Image
                source={{ uri: post.author.image_url }}
                style={{ height: 40, width: 40, borderRadius: 20 }}
              />
            ) : (
              <View style={{ height: 40, width: 40, borderRadius: 20, backgroundColor: c.muted, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ color: c.mutedForeground, fontWeight: "700" }}>{post.author?.name?.[0] ?? "A"}</Text>
              </View>
            )}
            <View>
              <Text style={{ color: c.foreground, fontWeight: "700" }}>{post.author?.name ?? "AIM Editorial"}</Text>
              <Text style={{ color: c.mutedForeground, fontSize: 12 }}>
                {dateStr}{post.read_time ? ` · ${post.read_time}` : ""}
              </Text>
            </View>
          </View>

          {paywall.loading ? (
            <ActivityIndicator color={c.foreground} style={{ marginTop: 20 }} />
          ) : paywall.locked ? (
            <>
              <View style={{ maxHeight: 260, overflow: "hidden", marginTop: 12 }}>
                <RenderHTML
                  contentWidth={width - 40}
                  source={{ html: post.content }}
                  baseStyle={{ color: c.foreground, fontFamily: "Georgia", fontSize: 17, lineHeight: 27 }}
                />
              </View>
              <Paywall />
            </>
          ) : (
            <View style={{ marginTop: 12 }}>
              <RenderHTML
                contentWidth={width - 40}
                source={{ html: post.content }}
                baseStyle={{ color: c.foreground, fontFamily: "Georgia", fontSize: 17, lineHeight: 27 }}
              />
            </View>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}
