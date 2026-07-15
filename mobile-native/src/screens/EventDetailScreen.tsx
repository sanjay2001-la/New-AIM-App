import React from "react";
import { ScrollView, View, Text, Pressable, ActivityIndicator, useWindowDimensions, Linking } from "react-native";
import { Image } from "expo-image";
import { ArrowLeft, MapPin, Calendar, ExternalLink } from "lucide-react-native";
import { useQuery } from "@tanstack/react-query";
import RenderHTML from "react-native-render-html";
import { Screen } from "@/components/Screen";
import { fetchEventBySlug } from "@/lib/events";
import { useTheme } from "@/theme-context";
import type { RootScreenProps } from "@/navigation/types";

export function EventDetailScreen({ route, navigation }: RootScreenProps<"Event">) {
  const c = useTheme();
  const { width } = useWindowDimensions();
  const { data, isLoading } = useQuery({
    queryKey: ["event", route.params.slug],
    queryFn: () => fetchEventBySlug(route.params.slug),
  });

  if (isLoading) {
    return (
      <Screen>
        <ActivityIndicator color={c.foreground} style={{ marginTop: 40 }} />
      </Screen>
    );
  }
  if (!data) {
    return (
      <Screen>
        <Text style={{ color: c.mutedForeground, textAlign: "center", padding: 40 }}>
          Event not found.
        </Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={{ padding: 8 }}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => ({ padding: 10, borderRadius: 999, backgroundColor: pressed ? c.muted : "transparent", alignSelf: "flex-start" })}
        >
          <ArrowLeft color={c.foreground} size={22} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {data.featured_image && (
          <Image
            source={{ uri: data.featured_image }}
            style={{ width: "100%", aspectRatio: 16 / 9 }}
            contentFit="cover"
          />
        )}
        <View style={{ padding: 20 }}>
          <Text style={{ fontFamily: "Georgia", fontSize: 24, fontWeight: "800", color: c.foreground }}>
            {data.name}
          </Text>
          {data.tagline && (
            <Text style={{ color: c.mutedForeground, marginTop: 6, fontSize: 15 }}>{data.tagline}</Text>
          )}
          <View style={{ marginTop: 14, gap: 8 }}>
            <Row icon={<Calendar color={c.mutedForeground} size={16} />} color={c.foreground}>
              {new Date(data.start_date).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}
            </Row>
            {!!data.location && (
              <Row icon={<MapPin color={c.mutedForeground} size={16} />} color={c.foreground}>
                {data.location}
              </Row>
            )}
          </View>
          {data.website && (
            <Pressable
              onPress={() => Linking.openURL(data.website!)}
              style={({ pressed }) => ({
                marginTop: 18,
                padding: 14,
                borderRadius: 12,
                backgroundColor: c.primary,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                opacity: pressed ? 0.9 : 1,
              })}
            >
              <Text style={{ color: c.primaryForeground, fontWeight: "700" }}>Visit event site</Text>
              <ExternalLink color={c.primaryForeground} size={16} />
            </Pressable>
          )}
          {!!data.description && (
            <View style={{ marginTop: 16 }}>
              <RenderHTML
                contentWidth={width - 40}
                source={{ html: data.description }}
                baseStyle={{ color: c.foreground, fontSize: 15, lineHeight: 23 }}
              />
            </View>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

function Row({ icon, children, color }: { icon: React.ReactNode; children: React.ReactNode; color: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      {icon}
      <Text style={{ color }}>{children}</Text>
    </View>
  );
}
