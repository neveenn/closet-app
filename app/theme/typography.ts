/**
 * Typography used across app. PlayfairDisplay for main headings
 * Nunito for subtext
 */


import { Platform } from "react-native"
import {
  PlayfairDisplay_400Regular as playfairRegular,
  PlayfairDisplay_500Medium as playfairMedium,
  PlayfairDisplay_600SemiBold as playfairSemiBold,
  PlayfairDisplay_700Bold as playfairBold,
} from "@expo-google-fonts/playfair-display"
import {
  Nunito_400Regular as nunitoRegular,
  Nunito_500Medium as nunitoMedium,
  Nunito_600SemiBold as nunitoSemiBold,
  Nunito_700Bold as nunitoBold,
} from "@expo-google-fonts/nunito"

export const customFontsToLoad = {
  playfairRegular,
  playfairMedium,
  playfairSemiBold,
  playfairBold,
  nunitoRegular,
  nunitoMedium,
  nunitoSemiBold,
  nunitoBold,
}

const fonts = {
  playfair: {
    normal: "playfairRegular",
    medium: "playfairMedium",
    semiBold: "playfairSemiBold",
    bold: "playfairBold",
  },
  nunito: {
    normal: "nunitoRegular",
    medium: "nunitoMedium",
    semiBold: "nunitoSemiBold",
    bold: "nunitoBold",
  },
  helveticaNeue: {
    thin: "HelveticaNeue-Thin",
    light: "HelveticaNeue-Light",
    normal: "Helvetica Neue",
    medium: "HelveticaNeue-Medium",
  },
  courier: {
    normal: "Courier",
  },
  sansSerif: {
    thin: "sans-serif-thin",
    light: "sans-serif-light",
    normal: "sans-serif",
    medium: "sans-serif-medium",
  },
  monospace: {
    normal: "monospace",
  },
}

export const typography = {
  fonts,
  primary: fonts.nunito,
  secondary: fonts.playfair,
  code: Platform.select({ ios: fonts.courier, android: fonts.monospace }),
}