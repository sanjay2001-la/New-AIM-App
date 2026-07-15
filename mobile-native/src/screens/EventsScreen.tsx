import React from "react";
import { View, Text, FlatList, Pressable, ActivityIndicator, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { useQuery } from "@tanstack/react-query";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Screen } from "@/components/Screen";
import { fetchEvents } from "@/lib/events";
import { useTheme } from "@/theme-context";
import type { RootStackParamList } from "@/navigation/types";

export function EventsScreen() {
  const c = useTheme();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { data, isLoading } = useQuery({ queryKey: ["events"], queryFn: () => fetchEvents(100) });

  return (
    <Screen>
      <View style={{ padding: 16 }}>
        <Text style={{ fontSize: 22, fontWeight: "800", color: c.foreground, fontFamily: "Georgia" }}>
          Events
        </Text>
      </View>
      {isLoading ? (
        <ActivityIndicator color={c.foreground} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={data ?? []}
          keyExtractor={(e) => e.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => nav.navigate("Event", { slug: item.slug })}
              style={({ pressed }) => [
                styles.card,
                { backgroundColor: c.card, borderColor: c.border, opacity: pressed ? 0.9 : 1 },
              ]}
            >
              {item.featured_image && (
                <Image
                  source={{ uri: item.featured_image }}
                  style={{ width: "100%", aspectRatio: 16 / 9 }}
                  contentFit="cover"
                />
              )}
              <View style={{ padding: 14 }}>
                <Text style={{ color: c.foreground, fontWeight: "700", fontSize: 16 }}>{item.name}</Text>
                <Text style={{ color: c.mutedForeground, fontSize: 12, marginTop: 4 }}>
                  {new Date(item.start_date).toLocaleDateString(undefined, {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                  {item.location ? ` · ${item.location}` : ""}
                </Text>
              </View>
            </Pressable>
          )}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
    marginBottom: 12,
  },
});
