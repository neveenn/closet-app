import { FC, useState, useEffect } from "react"
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native"
import * as Location from "expo-location"
import { supabase } from "@/services/supabase"

interface Garment {
  id: string
  image_url: string
  name: string | null
  category: string | null
  color: string | null
  tags: string[] | null
}

interface WeatherData {
  temperature: number
  condition: string
}

interface OutfitSuggestion {
  garment_ids: string[]
  explanation: string
  outfit_name: string
}

export const TodayScreen: FC = () => {
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [garments, setGarments] = useState<Garment[]>([])
  const [suggestion, setSuggestion] = useState<OutfitSuggestion | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchGarments()
    fetchWeather()
  }, [])

  const fetchGarments = async () => {
    const { data, error } = await supabase
      .from("garments")
      .select("id, image_url, name, category, color, tags")
    if (!error) setGarments(data)
  }

  const fetchWeather = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync()
    if (status !== "granted") {
      setError("Location permission denied. We need it to check the weather!")
      return
    }

    const location = await Location.getCurrentPositionAsync({})
    const { latitude, longitude } = location.coords

    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weathercode&temperature_unit=fahrenheit`
    )
    const data = await res.json()

    const temp = Math.round(data.current.temperature_2m)
    const code = data.current.weathercode
    const condition = weatherCodeToCondition(code)

    setWeather({ temperature: temp, condition })
  }

  const getSuggestion = async () => {
    if (!weather || garments.length === 0) return
    setLoading(true)
    setSuggestion(null)

    const wardrobeSummary = garments.map((g) => ({
      id: g.id,
      name: g.name,
      category: g.category,
      color: g.color,
      tags: g.tags,
    }))

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY!,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 500,
        messages: [
          {
            role: "user",
            content: `You are a personal stylist. The weather today is ${weather.temperature}°F and ${weather.condition}.

Here is the user's wardrobe:
${JSON.stringify(wardrobeSummary, null, 2)}

Pick the best outfit for today's weather and respond with ONLY a JSON object, no other text:
{
  "outfit_name": "a creative name for this outfit",
  "garment_ids": ["id1", "id2"],
  "explanation": "a short friendly explanation of why this outfit works for today's weather"
}

Only include garment IDs that exist in the wardrobe above.`,
          },
        ],
      }),
    })

    const aiData = await response.json()
    const raw = aiData.content[0].text.replace(/```json|```/g, "").trim()
    const parsed = JSON.parse(raw)
    setSuggestion(parsed)
    setLoading(false)
  }

  const suggestedGarments = suggestion
    ? garments.filter((g) => suggestion.garment_ids.includes(g.id))
    : []

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Today</Text>

      {error && <Text style={styles.error}>{error}</Text>}

      {weather && (
        <View style={styles.weatherCard}>
          <Text style={styles.weatherTemp}>{weather.temperature}°F</Text>
          <Text style={styles.weatherCondition}>{weather.condition}</Text>
        </View>
      )}

      {!weather && !error && (
        <ActivityIndicator style={{ marginTop: 20 }} />
      )}

      <Pressable
        style={[styles.button, (!weather || garments.length === 0) && styles.buttonDisabled]}
        onPress={getSuggestion}
        disabled={!weather || garments.length === 0 || loading}
      >
        <Text style={styles.buttonText}>
          {loading ? "Styling you..." : "✨ Dress Me Today"}
        </Text>
      </Pressable>

      {garments.length === 0 && (
        <Text style={styles.hint}>Add some clothes to your wardrobe first!</Text>
      )}

      {loading && <ActivityIndicator style={{ marginTop: 40 }} />}

      {suggestion && (
        <View style={styles.suggestionCard}>
          <Text style={styles.outfitName}>{suggestion.outfit_name}</Text>
          <Text style={styles.explanation}>{suggestion.explanation}</Text>
          <View style={styles.garmentRow}>
            {suggestedGarments.map((g) => (
              <View key={g.id} style={styles.garmentItem}>
                <Image source={{ uri: g.image_url }} style={styles.garmentImage} />
                <Text style={styles.garmentLabel}>{g.name}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  )
}

function weatherCodeToCondition(code: number): string {
  if (code === 0) return "sunny and clear"
  if (code <= 3) return "partly cloudy"
  if (code <= 48) return "foggy"
  if (code <= 67) return "rainy"
  if (code <= 77) return "snowy"
  if (code <= 82) return "rainy"
  if (code <= 99) return "stormy"
  return "mild"
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F1EB"},
  content: { padding: 24, paddingTop: 60 },
  title: {
    fontSize: 32,
    fontFamily: "playfairBold",
    marginBottom: 24,
    color: "#1A1614",
    letterSpacing: 0.5,
  },
  weatherCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 28,
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#1A1614",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  weatherTemp: {
    fontSize: 64,
    fontFamily: "playfairBold",
    color: "#1A1614",
    lineHeight: 72,
  },
  weatherCondition: {
    fontSize: 16,
    fontFamily: "nunitoRegular",
    color: "#A89E96",
    marginTop: 4,
    textTransform: "capitalize",
  },
  button: {
    backgroundColor: "#1A1614",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#1A1614",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: { backgroundColor: "#D9D3CC" },
  buttonText: {
    color: "#fff",
    fontSize: 17,
    fontFamily: "nunitoBold",
    letterSpacing: 0.3,
  },
  hint: {
    textAlign: "center",
    color: "#A89E96",
    fontSize: 14,
    fontFamily: "nunitoRegular",
    marginBottom: 24,
  },
  error: {
    color: "#C03403",
    textAlign: "center",
    marginBottom: 16,
    fontFamily: "nunitoRegular",
  },
  suggestionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 22,
    marginTop: 8,
    shadowColor: "#1A1614",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  outfitName: {
    fontSize: 22,
    fontFamily: "playfairBold",
    color: "#1A1614",
    marginBottom: 8,
  },
  explanation: {
    fontSize: 15,
    fontFamily: "nunitoRegular",
    color: "#6B6460",
    lineHeight: 24,
    marginBottom: 20,
  },
  garmentRow: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  garmentItem: { alignItems: "center", width: 80 },
  garmentImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  garmentLabel: {
    fontSize: 11,
    fontFamily: "nunitoRegular",
    color: "#A89E96",
    marginTop: 6,
    textAlign: "center",
  },
})