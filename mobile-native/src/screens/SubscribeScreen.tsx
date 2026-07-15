import React from "react";
import { ScrollView, View, Text, Pressable, ActivityIndicator, StyleSheet } from "react-native";
import { ArrowLeft, Check, ShieldCheck, Sparkles, ExternalLink } from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { usePlans, useSubscription } from "@/hooks/useSubscription";
import { formatPrice, billingLabel } from "@/lib/subscription";
import { openSubscribe } from "@/lib/subscribe-url";
import { useTheme } from "@/theme-context";
import type { RootScreenProps } from "@/navigation/types";

export function SubscribeScreen({ navigation }: RootScreenProps<"Subscribe">) {
  const c = useTheme();
  const plansQuery = usePlans();
  const { isSubscriber, plan: currentPlan, subscription, loading } = useSubscription();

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
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 0 }}>
        <View style={{ height: 44, width: 44, borderRadius: 12, backgroundColor: c.primary, alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
          <Sparkles color={c.primaryForeground} size={22} />
        </View>
        <Text style={{ fontFamily: "Georgia", fontSize: 24, fontWeight: "800", color: c.foreground, lineHeight: 30 }}>
          Unlimited AI & tech insights
        </Text>
        <Text style={{ color: c.mutedForeground, marginTop: 8, lineHeight: 22 }}>
          One membership works here and on Analytics India Magazine. Subscribe on
          the AIM website — you'll unlock content in the app automatically.
        </Text>

        {isSubscriber && (
          <View style={{ marginTop: 16, borderWidth: 1, borderColor: c.primary, backgroundColor: `${c.primary}22`, padding: 14, borderRadius: 14 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <ShieldCheck color={c.primary} size={16} />
              <Text style={{ color: c.foreground, fontWeight: "700" }}>
                You're a member{currentPlan ? ` — ${currentPlan.name}` : ""}
              </Text>
            </View>
            {subscription?.current_period_end && (
              <Text style={{ color: c.mutedForeground, fontSize: 12, marginTop: 4 }}>
                {subscription.cancel_at_period_end ? "Access until " : "Renews "}
                {new Date(subscription.current_period_end).toLocaleDateString()}
              </Text>
            )}
          </View>
        )}

        {(plansQuery.isLoading || loading) && (
          <ActivityIndicator color={c.foreground} style={{ marginTop: 24 }} />
        )}

        {plansQuery.data?.map((plan, idx) => {
          const popular = idx === 1;
          return (
            <View
              key={plan.id}
              style={[
                styles.planCard,
                {
                  backgroundColor: c.card,
                  borderColor: popular ? c.primary : c.border,
                  borderWidth: popular ? 2 : StyleSheet.hairlineWidth,
                },
              ]}
            >
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <Text style={{ color: c.foreground, fontWeight: "700", fontSize: 16 }}>{plan.name}</Text>
                    {popular && (
                      <Text
                        style={{
                          fontSize: 10, fontWeight: "800", textTransform: "uppercase", letterSpacing: 1,
                          color: c.primaryForeground, backgroundColor: c.primary,
                          paddingHorizontal: 6, paddingVertical: 2, borderRadius: 999,
                        }}
                      >
                        Popular
                      </Text>
                    )}
                  </View>
                  {!!plan.description && (
                    <Text style={{ color: c.mutedForeground, fontSize: 12, marginTop: 4 }}>{plan.description}</Text>
                  )}
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={{ fontFamily: "Georgia", fontSize: 22, fontWeight: "800", color: c.foreground }}>
                    {formatPrice(plan.price_inr)}
                  </Text>
                  <Text style={{ color: c.mutedForeground, fontSize: 12 }}>{billingLabel(plan.billing_period)}</Text>
                </View>
              </View>
              {plan.features?.length > 0 && (
                <View style={{ marginTop: 12, gap: 6 }}>
                  {plan.features.map((f) => (
                    <View key={f} style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
                      <Check color={c.primary} size={14} style={{ marginTop: 3 }} />
                      <Text style={{ color: c.foreground, fontSize: 14, flex: 1 }}>{f}</Text>
                    </View>
                  ))}
                </View>
              )}
              {!isSubscriber && (
                <Pressable
                  onPress={openSubscribe}
                  style={({ pressed }) => ({
                    marginTop: 16, height: 44, borderRadius: 999, backgroundColor: c.primary,
                    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6,
                    opacity: pressed ? 0.9 : 1,
                  })}
                >
                  <Text style={{ color: c.primaryForeground, fontWeight: "700" }}>Subscribe on AIM</Text>
                  <ExternalLink color={c.primaryForeground} size={14} />
                </Pressable>
              )}
            </View>
          );
        })}

        <Text style={{ marginTop: 20, textAlign: "center", fontSize: 11, color: c.mutedForeground }}>
          Payments are handled securely on analyticsindiamag.com. Cancel anytime.
        </Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  planCard: {
    marginTop: 16,
    borderRadius: 16,
    padding: 18,
  },
});
