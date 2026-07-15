import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { TabNavigator } from "./TabNavigator";
import { ArticleScreen } from "@/screens/ArticleScreen";
import { CategoryScreen } from "@/screens/CategoryScreen";
import { EventDetailScreen } from "@/screens/EventDetailScreen";
import { LoginScreen } from "@/screens/LoginScreen";
import { SubscribeScreen } from "@/screens/SubscribeScreen";
import { SearchScreen } from "@/screens/SearchScreen";
import type { RootStackParamList } from "./types";

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={TabNavigator} />
      <Stack.Screen name="Article" component={ArticleScreen} />
      <Stack.Screen name="Category" component={CategoryScreen} />
      <Stack.Screen name="Event" component={EventDetailScreen} />
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ presentation: "modal" }}
      />
      <Stack.Screen name="Subscribe" component={SubscribeScreen} />
      <Stack.Screen
        name="Search"
        component={SearchScreen}
        options={{ presentation: "modal" }}
      />
    </Stack.Navigator>
  );
}
