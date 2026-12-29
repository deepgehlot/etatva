/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from "react-native";

const tintColorLight = "#0a7ea4";
// const tintColor = "#3cc688";
const tintColor = "#6a9d47";

export const Colors = {
  light: {
    text: "#11181C",
    background: "#fff",
    tint: tintColor,
    icon: "#687076",
    tabIconDefault: "#687076",
    tabIconSelected: tintColorLight,
    tabIconInActive: "#8389a3",
    tabIconActive: "#FFF",
    secondaryBackground: "#F7F8FA",
    SkeltonColors: '#fff',
    SkeltonBackground: '#ddd',
    error: "#ff3535ff",
  },
  dark: {
    text: "#ECEDEE",
    background: "#121417",
    tint: tintColor,
    icon: "#9BA1A6",
    tabIconDefault: "#9BA1A6",
    tabIconSelected: tintColor,
    tabIconInActive: "#8389a3",
    tabIconActive: "#FFF",
    secondaryBackground: "#1C1F24",
    SkeltonColors: '#2A2E35',
    SkeltonBackground: '#1C1F24',
    error: "#ff3535ff",
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: "system-ui",
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: "ui-serif",
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: "ui-rounded",
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
