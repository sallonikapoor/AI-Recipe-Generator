/**
 * Theme constants for light/dark mode, fonts, spacing, and radii.
 * You can import { theme } anywhere to style your UI consistently.
 */

import { Platform } from "react-native";

const tintColorLight = "#3B82F6"; // nicer primary blue
const tintColorDark = "#8AB4FF";  // works well in dark mode

export const Colors = {
  light: {
    text: "#11181C",
    background: "#F7F8FA",
    card: "#FFFFFF",
    border: "#E5E7EB",
    subtext: "#6B7280",
    tint: tintColorLight,
    icon: "#687076",
    tabIconDefault: "#687076",
    tabIconSelected: tintColorLight,
    danger: "#EF4444",
    muted: "#F3F4F6",
  },
  dark: {
    text: "#ECEDEE",
    background: "#151718",
    card: "#1B1E21",
    border: "#2A2F33",
    subtext: "#9BA1A6",
    tint: tintColorDark,
    icon: "#9BA1A6",
    tabIconDefault: "#9BA1A6",
    tabIconSelected: tintColorDark,
    danger: "#F87171",
    muted: "#111316",
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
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
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

/** Layout tokens */
const radius = { sm: 6, md: 10, lg: 14, xl: 20 };
const space = { xs: 4, sm: 8, md: 12, lg: 20, xl: 28 };

/** Subtle shadows */
const shadow = {
  light: {
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 1,
  },
  dark: {
    shadowColor: "#000",
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
  },
};

/** Unified theme export */
export const theme = {
  colors: Colors.light,
  radius,
  space,
  shadow,
};

/** For dynamic switching with dark mode */
export function resolveTheme(mode: "light" | "dark") {
  return {
    colors: Colors[mode],
    radius,
    space,
    shadow: shadow[mode],
  };
}
