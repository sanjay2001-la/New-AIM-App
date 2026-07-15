import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Home, LayoutGrid, Calendar, Bookmark, User } from "lucide-react-native";
import { HomeScreen } from "@/screens/HomeScreen";
import { TopicsScreen } from "@/screens/TopicsScreen";
import { EventsScreen } from "@/screens/EventsScreen";
import { BookmarksScreen } from "@/screens/BookmarksScreen";
import { ProfileScreen } from "@/screens/ProfileScreen";
import { useTheme } from "@/theme-context";
import type { TabParamList } from "./types";

const Tab = createBottomTabNavigator<TabParamList>();

export function TabNavigator() {
  const c = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: c.foreground,
        tabBarInactiveTintColor: c.mutedForeground,
        tabBarStyle: {
          backgroundColor: c.background,
          borderTopColor: c.border,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
        tabBarIcon: ({ color, size }) => {
          const Icon =
            route.name === "Home" ? Home :
            route.name === "Topics" ? LayoutGrid :
            route.name === "Events" ? Calendar :
            route.name === "Saved" ? Bookmark : User;
          return <Icon color={color} size={size ?? 22} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Topics" component={TopicsScreen} />
      <Tab.Screen name="Events" component={EventsScreen} />
      <Tab.Screen name="Saved" component={BookmarksScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
