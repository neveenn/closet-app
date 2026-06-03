import { NativeStackScreenProps } from "@react-navigation/native-stack"

export type AppStackParamList = {
  Login: undefined
  Signup: undefined
  Main: undefined
  Wardrobe: undefined
  Outfits: undefined
  Today: undefined
  Plan: undefined
  Me: undefined
}

export type AppStackScreenProps<T extends keyof AppStackParamList> = NativeStackScreenProps<AppStackParamList, T>

export type NavigationProps = object