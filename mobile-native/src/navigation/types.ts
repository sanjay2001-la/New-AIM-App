import type { NativeStackScreenProps } from "@react-navigation/native-stack";

export type RootStackParamList = {
  Tabs: undefined;
  Article: { slug: string };
  Category: { slug: string };
  Event: { slug: string };
  Login: { redirect?: string } | undefined;
  Subscribe: undefined;
  Search: undefined;
  AuthCallback: undefined;
};

export type RootScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type TabParamList = {
  Home: undefined;
  Topics: undefined;
  Events: undefined;
  Saved: undefined;
  Profile: undefined;
};
