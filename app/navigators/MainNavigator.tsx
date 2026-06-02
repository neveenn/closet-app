import { createBottomTabNavigator } from "@react-navigation/bottom-tabs"
import { Ionicons } from "@expo/vector-icons"
import { WardrobeScreen } from "@/screens/WardrobeScreen"
import { OutfitsScreen } from "@/screens/OutfitsScreen"
import { TodayScreen } from "@/screens/TodayScreen"
import { PlanScreen } from "@/screens/PlanScreen"
import { MeScreen } from "@/screens/MeScreen"

export type MainTabParamList = {
  Wardrobe: undefined
  Outfits: undefined
  Today: undefined
  Plan: undefined
  Me: undefined
}

const Tab = createBottomTabNavigator<MainTabParamList>()

export const MainNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopColor: "#F0EDE8",
          borderTopWidth: 1,
          height: 88,
          paddingBottom: 24,
          paddingTop: 12,
        },
        tabBarActiveTintColor: "#1A1614",
        tabBarInactiveTintColor: "#D9D3CC",
        tabBarLabelStyle: {
          fontFamily: "nunitoSemiBold",
          fontSize: 11,
          letterSpacing: 0.5,
        },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            Wardrobe: "shirt-outline",
            Outfits: "albums-outline",
            Today: "partly-sunny-outline",
            Plan: "calendar-outline",
            Me: "person-outline",
          }
          return <Ionicons name={icons[route.name]} size={22} color={color} />
        },
      })}
    >
      <Tab.Screen name="Wardrobe" component={WardrobeScreen} />
      <Tab.Screen name="Outfits" component={OutfitsScreen} />
      <Tab.Screen name="Today" component={TodayScreen} />
      <Tab.Screen name="Plan" component={PlanScreen} />
      <Tab.Screen name="Me" component={MeScreen}/>
    </Tab.Navigator>
  )
}