import * as WebBrowser from "expo-web-browser";

export const AIM_SUBSCRIBE_URL = "https://analyticsindiamag.com/subscribe";

export function openSubscribe() {
  return WebBrowser.openBrowserAsync(AIM_SUBSCRIBE_URL);
}
