const palette = {
  // Neutrals — warm off-white base
  neutral100: "#FFFFFF",
  neutral200: "#FAF8F5",
  neutral300: "#F0EDE8",
  neutral400: "#D9D3CC",
  neutral500: "#A89E96",
  neutral600: "#6B6460",
  neutral700: "#3D3835",
  neutral800: "#1A1614",
  neutral900: "#000000",

  // Primary — warm gold/champagne
  primary100: "#FDF6E8",
  primary200: "#F9E8C0",
  primary300: "#F2D48A",
  primary400: "#E8BE55",
  primary500: "#C9A84C",
  primary600: "#A07830",

  // Accent — soft blush
  accent100: "#FDEEF0",
  accent200: "#F9D4DA",
  accent300: "#F0A8B4",
  accent400: "#E07A8F",
  accent500: "#C85470",

  // Status
  angry100: "#F2D6CD",
  angry500: "#C03403",

  overlay20: "rgba(26, 22, 20, 0.2)",
  overlay50: "rgba(26, 22, 20, 0.5)",
} as const

export const colors = {
  palette,
  transparent: "rgba(0, 0, 0, 0)",
  text: palette.neutral800,
  textDim: palette.neutral600,
  background: palette.neutral200,
  border: palette.neutral400,
  tint: palette.primary500,
  tintInactive: palette.neutral400,
  separator: palette.neutral300,
  error: palette.angry500,
  errorBackground: palette.angry100,
} as const