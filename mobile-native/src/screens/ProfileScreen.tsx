import React from "react";
import { View, Text, Pressable, ActivityIndicator, ScrollView } from "react-native";
import { LogOut, Crown, Bookmark, ChevronRight, Sparkles } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Screen } from "@/components/Screen";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { aimAuth } from "@/integrations/aim/auth-client";
import { useTheme } from "@/theme-context";
import type { RootStackParamList } from "@/navigation/types";
import { openSubscribe } from "@/lib/subscribe-url";

export function ProfileScreen() {
  const c = useTheme();
  const { user, loading } = useAuth();
  const { isSubscriber, plan, subscription } = useSubscription();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  if (loading) {
    return <Screen><ActivityIndicator color={c.foreground} style={{ marginTop: 40 }} /></Screen>;
  }

  if (!user) {
    return (
      <Screen>
        <View style={{ padding: 32, alignItems: "center" }}>
          <View
            style={{
              height: 72, width: 72, borderRadius: 36, backgroundColor: c.primary,
              alignItems: "center", justifyContent: "center", marginBottom: 16,
            }}
          >
            <Sparkles color={c.primaryForeground} size={30} />
          </View>
          <Text style={{ fontFamily: "Georgia", fontSize: 20, fontWeight: "700", color: c.foreground }}>
            Welcome to AIM Mobile
          </Text>
          <Text style={{ color: c.mutedForeground, marginTop: 8, textAlign: "center" }}>
            Sign in to save articles and sync your reading list.
          </Text>
          <Pressable
            onPress={() => nav.navigate("Login")}
            style={({ pressed }) => ({
              marginTop: 20, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 999,
              backgroundColor: c.primary, opacity: pressed ? 0.9 : 1,
            })}
          >
            <Text style={{ color: c.primaryForeground, fontWeight: "700" }}>Sign in / Create account</Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  const initial = (user.email ?? "U")[0].toUpperCase();

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 20 }}>
          <View style={{ height: 56, width: 56, borderRadius: 28, backgroundColor: c.primary, alignItems: "center", justifyContent: "center" }}>
            <Text style={{ fontSize: 22, fontWeight: "800", color: c.primaryForeground }}>{initial}</Text>
          </View>
          <View>
            <Text style={{ color: c.foreground, fontWeight: "700" }}>{user.email}</Text>
            <Text style={{ color: c.mutedForeground, fontSize: 12 }}>
              {isSubscriber ? plan?.name ?? "Member" : "AIM reader"}
            </Text>
          </View>
        </View>

        {isSubscriber ? (
          <View style={{ borderWidth: 1, borderColor: c.primary, backgroundColor: `${c.primary}22`, borderRadius: 14, padding: 14, marginBottom: 16 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Crown color={c.primary} size={16} />
              <Text style={{ color: c.foreground, fontWeight: "700" }}>{plan?.name ?? "Active membership"}</Text>
            </View>
            {subscription?.current_period_end && (
              <Text style={{ color: c.mutedForeground, fontSize: 12, marginTop: 4 }}>
                {subscription.cancel_at_period_end ? "Access until " : "Renews "}
                {new Date(subscription.current_period_end).toLocaleDateString()}
              </Text>
            )}
          </View>
        ) : (
          <Pressable
            onPress={openSubscribe}
            style={({ pressed }) => ({
              flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: c.primary,
              padding: 16, borderRadius: 14, marginBottom: 16, opacity: pressed ? 0.9 : 1,
            })}
          >
            <Crown color={c.primaryForeground} size={20} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: c.primaryForeground, fontWeight: "700" }}>Go premium</Text>
              <Text style={{ color: c.primaryForeground, opacity: 0.85, fontSize: 12 }}>
                Unlimited articles, ad-free
              </Text>
            </View>
            <ChevronRight color={c.primaryForeground} size={20} />
          </Pressable>
        )}

        <View style={{ borderWidth: 1, borderColor: c.border, borderRadius: 14, backgroundColor: c.card, overflow: "hidden" }}>
          <Pressable
            onPress={() => nav.navigate("Tabs", { screen: "Saved" } as never)}
            style={({ pressed }) => ({
              flexDirection: "row", alignItems: "center", gap: 12, padding: 16,
              backgroundColor: pressed ? c.muted : "transparent",
            })}
          >
            <Bookmark color={c.mutedForeground} size={20} />
            <Text style={{ color: c.foreground, fontWeight: "600" }}>Saved articles</Text>
          </Pressable>
          <View style={{ height: 1, backgroundColor: c.border }} />
          <Pressable
            onPress={async () => { await aimAuth.auth.signOut(); }}
            style={({ pressed }) => ({
              flexDirection: "row", alignItems: "center", gap: 12, padding: 16,
              backgroundColor: pressed ? c.muted : "transparent",
            })}
          >
            <LogOut color={c.destructive} size={20} />
            <Text style={{ color: c.destructive, fontWeight: "600" }}>Sign out</Text>
          </Pressable>
        </View>
        <Text style={{ marginTop: 24, textAlign: "center", fontSize: 11, color: c.mutedForeground }}>
          AIM Mobile · powered by Analytics India Magazine
        </Text>
      </ScrollView>
    </Screen>
  );
}
