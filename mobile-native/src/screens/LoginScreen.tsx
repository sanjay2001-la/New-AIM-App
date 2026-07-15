import React, { useState } from "react";
import { View, Text, TextInput, Pressable, ActivityIndicator, ScrollView, Alert } from "react-native";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import { ArrowLeft } from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { aimAuth } from "@/integrations/aim/auth-client";
import { useTheme } from "@/theme-context";
import type { RootScreenProps } from "@/navigation/types";

WebBrowser.maybeCompleteAuthSession();

export function LoginScreen({ navigation }: RootScreenProps<"Login">) {
  const c = useTheme();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    try {
      if (mode === "signin") {
        const { error } = await aimAuth.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigation.goBack();
      } else {
        const { data, error } = await aimAuth.auth.signUp({ email, password });
        if (error) throw error;
        if (data.session) navigation.goBack();
        else Alert.alert("Check your email", "Confirm your account, then sign in.");
      }
    } catch (err) {
      Alert.alert("Error", err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const google = async () => {
    setLoading(true);
    try {
      const redirectTo = Linking.createURL("auth-callback");
      const { data, error } = await aimAuth.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo, skipBrowserRedirect: true },
      });
      if (error) throw error;
      if (!data?.url) throw new Error("No auth URL");
      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
      if (result.type === "success" && result.url) {
        const { params, errorCode } = extractParams(result.url);
        if (errorCode) throw new Error(errorCode);
        if (params.access_token && params.refresh_token) {
          const { error: setErr } = await aimAuth.auth.setSession({
            access_token: params.access_token,
            refresh_token: params.refresh_token,
          });
          if (setErr) throw setErr;
        }
        navigation.goBack();
      }
    } catch (err) {
      Alert.alert("Google sign-in failed", err instanceof Error ? err.message : "Try again");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <View style={{ padding: 8 }}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => ({ padding: 10, borderRadius: 999, alignSelf: "flex-start", backgroundColor: pressed ? c.muted : "transparent" })}
        >
          <ArrowLeft color={c.foreground} size={22} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 8 }} keyboardShouldPersistTaps="handled">
        <View style={{ height: 48, width: 48, borderRadius: 12, backgroundColor: c.primary, alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
          <Text style={{ fontSize: 22, fontWeight: "900", color: c.primaryForeground }}>A</Text>
        </View>
        <Text style={{ fontFamily: "Georgia", fontSize: 24, fontWeight: "800", color: c.foreground }}>
          {mode === "signin" ? "Welcome back" : "Create your account"}
        </Text>
        <Text style={{ color: c.mutedForeground, marginTop: 6 }}>
          One account works across the app and Analytics India Magazine.
        </Text>

        <Pressable
          onPress={google}
          disabled={loading}
          style={({ pressed }) => ({
            marginTop: 20, height: 48, borderRadius: 12, borderWidth: 1, borderColor: c.border,
            backgroundColor: c.card, alignItems: "center", justifyContent: "center",
            opacity: pressed || loading ? 0.7 : 1,
          })}
        >
          <Text style={{ color: c.foreground, fontWeight: "700" }}>Continue with Google</Text>
        </Pressable>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginVertical: 16 }}>
          <View style={{ flex: 1, height: 1, backgroundColor: c.border }} />
          <Text style={{ color: c.mutedForeground, fontSize: 12 }}>or</Text>
          <View style={{ flex: 1, height: 1, backgroundColor: c.border }} />
        </View>

        <Text style={{ color: c.mutedForeground, fontSize: 12 }}>Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          textContentType="emailAddress"
          style={{
            marginTop: 4, height: 48, paddingHorizontal: 14, borderRadius: 12,
            backgroundColor: c.muted, color: c.foreground, fontSize: 15,
          }}
        />
        <Text style={{ color: c.mutedForeground, fontSize: 12, marginTop: 12 }}>Password</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          textContentType={mode === "signin" ? "password" : "newPassword"}
          style={{
            marginTop: 4, height: 48, paddingHorizontal: 14, borderRadius: 12,
            backgroundColor: c.muted, color: c.foreground, fontSize: 15,
          }}
        />

        <Pressable
          onPress={submit}
          disabled={loading || !email || !password}
          style={({ pressed }) => ({
            marginTop: 20, height: 48, borderRadius: 12, backgroundColor: c.primary,
            alignItems: "center", justifyContent: "center",
            opacity: loading || !email || !password ? 0.6 : pressed ? 0.9 : 1,
          })}
        >
          {loading ? (
            <ActivityIndicator color={c.primaryForeground} />
          ) : (
            <Text style={{ color: c.primaryForeground, fontWeight: "700" }}>
              {mode === "signin" ? "Sign in" : "Create account"}
            </Text>
          )}
        </Pressable>

        <Pressable onPress={() => setMode(mode === "signin" ? "signup" : "signin")} style={{ marginTop: 16, alignItems: "center" }}>
          <Text style={{ color: c.mutedForeground }}>
            {mode === "signin" ? "New here? Create an account" : "Already have an account? Sign in"}
          </Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}

function extractParams(url: string): { params: Record<string, string>; errorCode?: string } {
  const params: Record<string, string> = {};
  const { queryParams } = Linking.parse(url);
  if (queryParams) for (const [k, v] of Object.entries(queryParams)) if (typeof v === "string") params[k] = v;
  const hash = url.split("#")[1];
  if (hash) {
    for (const kv of hash.split("&")) {
      const [k, v] = kv.split("=");
      if (k && v) params[k] = decodeURIComponent(v);
    }
  }
  return { params, errorCode: params.error_code || params.error };
}
