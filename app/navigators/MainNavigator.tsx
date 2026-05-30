import { createBottomTabNavigator } from "@react-navigation/bottom-tabs"
import { WardrobeScreen } from "@/screens/WardrobeScreen"
import { OutfitsScreen } from "@/screens/OutfitsScreen"
import { TodayScreen } from "@/screens/TodayScreen"

export type MainTabParamList = {
  Wardrobe: undefined
  Outfits: undefined
  Today: undefined
}

const Tab = createBottomTabNavigator<MainTabParamList>()

export const MainNavigator = () => {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Wardrobe" component={WardrobeScreen} />
      <Tab.Screen name="Outfits" component={OutfitsScreen} />
      <Tab.Screen name="Today" component={TodayScreen} />
    </Tab.Navigator>
  )
}