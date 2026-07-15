# AIM Mobile (React Native)

Native iOS + Android build of AIM Mobile, using Expo SDK 51 and React Navigation. This lives alongside the web app in `/src`; nothing here is imported by the web build.

## Quick start

Run these commands on your own machine (Lovable's sandbox is web-only and cannot build React Native):

```bash
cd mobile-native
npm install
npx expo start
```

Then scan the QR code with the **Expo Go** app on your phone (iOS App Store / Google Play), or press `i` / `a` for iOS Simulator / Android Emulator (requires Xcode / Android Studio).

## Ship to the stores

```bash
npm install -g eas-cli
eas login
eas build:configure     # first time only
eas build -p ios        # produces an .ipa for App Store Connect
eas build -p android    # produces an .aab for Google Play
eas submit -p ios
eas submit -p android
```

Prerequisites:
- Apple Developer account ($99/yr)
- Google Play Console account ($25 one-time)
- Bundle ID / package (default `com.aim.mobile` in `app.json` — change if you already own a different one)

## Auth (Google OAuth)

Google sign-in uses `expo-web-browser` to open Supabase's OAuth in the system browser and returns via the deep link `aimmobile://auth-callback`. Add that redirect URI to the **AIM** Supabase project's allowed redirect URLs (one-time).

## What's here vs. what stays on web

| Feature | RN app |
|---|---|
| Home / Topics / Category / Article / Search | ✅ |
| Events list + detail | ✅ |
| Bookmarks + Profile + Auth (email + Google) | ✅ |
| Paywall + Subscribe | ✅ — CTAs open `analyticsindiamag.com/subscribe` in the system browser (no in-app payments, matches web behavior and avoids Apple/Google IAP rules) |
| Push notifications | not yet — add with `expo-notifications` when ready |
| Offline article caching | not yet — currently in-memory only |

## Notes

- Content source: same AIM Supabase project as the web app (read-only).
- Auth session: `@react-native-async-storage/async-storage`.
- Article HTML rendered with `react-native-render-html`.
