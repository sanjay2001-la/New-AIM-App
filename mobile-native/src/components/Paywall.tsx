import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Lock, Check } from "lucide-react-native";
import { useTheme } from "@/theme-context";
import { openSubscribe } from "@/lib/subscribe-url";
import { useAuth } from "@/hooks/useAuth";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "@/navigation/types";

const PERKS = [
  "Unlimited full articles",
  "Ad-free reading",
  "Full expert analysis",
  "Exclusive newsletters",
];

export function Paywall() {
  const c = useTheme();
  const { user } = useAuth();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
      <View style={[styles.icon, { backgroundColor: c.primary }]}>
        <Lock color={c.primaryForeground} size={22} />
      </View>
      <Text style={{ fontFamily: "Georgia", fontSize: 20, fontWeight: "700", color: c.foreground, textAlign: "center" }}>
        Subscribe to keep reading
      </Text>
      <Text style={{ marginTop: 8, fontSize: 14, color: c.mutedForeground, textAlign: "center", lineHeight: 20 }}>
        This is premium reporting from Analytics India Magazine. Join to unlock the full story.
      </Text>

      <View style={{ marginTop: 20, alignSelf: "stretch", paddingHorizontal: 24 }}>
        {PERKS.map((p) => (
          <View key={p} style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <Check color={c.primary} size={16} />
            <Text style={{ color: c.foreground, fontSize: 14 }}>{p}</Text>
          </View>
        ))}
      </View>

      <Pressable
        onPress={openSubscribe}
        style={({ pressed }) => [
          styles.cta,
          { backgroundColor: c.primary, opacity: pressed ? 0.85 : 1 },
        ]}
      >
        <Text style={{ color: c.primaryForeground, fontWeight: "700" }}>
          Continue on Analytics India Magazine
        </Text>
      </Pressable>

      {!user && (
        <Text style={{ marginTop: 12, fontSize: 12, color: c.mutedForeground }}>
          Already a member?{" "}
          <Text
            onPress={() => nav.navigate("Login", { redirect: "back" })}
            style={{ textDecorationLine: "underline", fontWeight: "600", color: c.foreground }}
          >
            Sign in
          </Text>
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 8,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 24,
    alignItems: "center",
  },
  icon: {
    height: 48,
    width: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  cta: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 999,
    alignSelf: "stretch",
    alignItems: "center",
  },
});
