# React Native (Expo) app scaffold

I'll generate a self-contained Expo + React Native codebase in a new top-level `mobile-native/` folder. The existing web app under `src/` is untouched — you keep shipping the web/PWA while the native app grows in parallel. You then run/build the RN app locally with Expo (EAS Build) and submit to Play Store + App Store.

## Why a separate folder

Lovable's sandbox is web-only (TanStack Start + Vite + Cloudflare Workers). React Native cannot run or build here — no Metro bundler, no iOS simulator, no Android SDK. So this scaffold is source code you take to your own machine (or EAS cloud build). Nothing in the RN folder is imported by the web build.

## Folder layout

```text
mobile-native/
  package.json           # Expo SDK 51, RN 0.74, React Navigation
  app.json               # Expo config: name, slug, icon, splash, bundle IDs
  babel.config.js
  tsconfig.json
  index.ts               # registerRootComponent(App)
  src/
    App.tsx              # NavigationContainer + Query provider + Auth provider
    theme.ts             # Colors/typography ported from styles.css tokens
    navigation/
      RootNavigator.tsx  # Stack: Tabs | Article | Event | Login | Subscribe | Search
      TabNavigator.tsx   # Home | Topics | Events | Saved | Profile
    screens/
      HomeScreen.tsx
      TopicsScreen.tsx
      CategoryScreen.tsx
      ArticleScreen.tsx  # RenderHTML for post body, paywall gate
      SearchScreen.tsx
      EventsScreen.tsx
      EventDetailScreen.tsx
      BookmarksScreen.tsx
      ProfileScreen.tsx
      LoginScreen.tsx
      SubscribeScreen.tsx  # Plan list; CTAs open analyticsindiamag.com/subscribe in browser
    components/
      PostCard.tsx
      Paywall.tsx        # "Continue on AIM" -> Linking.openURL
      SkeletonCard.tsx
    integrations/aim/
      client.ts          # Ports src/integrations/aim/client.ts (WP REST fetches)
      auth-client.ts     # Supabase JS client for AIM auth, AsyncStorage persistence
    lib/
      queries.ts         # React Query hooks: posts, categories, events, search
      bookmarks.ts       # AsyncStorage-backed, mirrors web bookmarks logic
      subscription.ts    # usePlans, useSubscription against AIM backend
      paywall.ts         # Same gating logic as web use-paywall
    assets/
      icon.png, splash.png, aim-logo.png
```

## Key dependency choices

- `expo` (SDK 51), `react-native` 0.74, TypeScript
- `@react-navigation/native` + `native-stack` + `bottom-tabs` (per your choice)
- `@tanstack/react-query` — same query keys as web so mental model transfers
- `@supabase/supabase-js` + `@react-native-async-storage/async-storage` for AIM auth session persistence
- `react-native-render-html` for article body (WordPress HTML)
- `expo-linking` + `expo-web-browser` to open `analyticsindiamag.com/subscribe` externally
- `expo-image` for fast image loading, `lucide-react-native` for icons

## Feature parity on day one

- Home, Topics, Category, Article reader (with paywall gate)
- Search
- Events list + detail
- Bookmarks (AsyncStorage) + Profile + Auth (email/password + Google via Supabase OAuth in system browser)
- Paywall + Subscribe screen — all subscribe CTAs call `Linking.openURL('https://analyticsindiamag.com/subscribe')`. No in-app payment (matches the web app's current behavior and avoids Apple/Google IAP rules for external digital goods).

## Auth notes

Google OAuth uses `expo-web-browser` `openAuthSessionAsync` against the same AIM Supabase project the web app already uses (`src/integrations/aim/auth-client.ts`). Deep-link redirect URI: `aimmobile://auth-callback` — added to Supabase allowed redirects (you'll do this in the AIM Supabase dashboard once).

## Store submission

`app.json` will include:
- iOS `bundleIdentifier: com.aim.mobile`, Android `package: com.aim.mobile` (change if you have preferences)
- Icons + splash generated from `src/assets/aim-logo.png`
- Permissions: none beyond network

Build + submit is a one-command flow with EAS: `eas build -p ios` / `eas build -p android`, then `eas submit`. You'll need Apple Developer ($99/yr) and Google Play Console ($25 one-time) accounts.

## Out of scope for this scaffold

- Push notifications (add later with `expo-notifications`)
- In-app payments (deliberately excluded — subscribe opens AIM website)
- Offline article caching beyond React Query's default in-memory cache

## After I generate the code

You'll:
1. `cd mobile-native && npm install`
2. `npx expo start` to run in Expo Go on your phone
3. When ready to ship: `npm install -g eas-cli && eas build`

Tell me your preferred iOS bundle ID / Android package name if `com.aim.mobile` doesn't work, otherwise I'll proceed with that.
