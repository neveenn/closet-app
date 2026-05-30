import { FC } from "react"
import { ViewStyle } from "react-native"
import type { AppStackScreenProps } from "@/navigators/navigationTypes"
import { Screen } from "@/components/Screen"
import { Text } from "@/components/Text"
// import { useNavigation } from "@react-navigation/native"

interface TodayScreenProps extends AppStackScreenProps<"Today"> {}

export const TodayScreen: FC<TodayScreenProps> = () => {
  // Pull in navigation via hook
  // const navigation = useNavigation()
  return (
    <Screen style={$root} preset="scroll">
      <Text text="today" />
    </Screen>
  )
}

const $root: ViewStyle = {
  flex: 1,
}
