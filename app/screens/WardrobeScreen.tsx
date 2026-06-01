import { FC, useState, useEffect } from "react"
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native"
import * as ImagePicker from "expo-image-picker"
import { supabase } from "@/services/supabase"

interface Garment {
  id: string
  image_url: string
  name: string | null
  category: string | null
  color: string | null
  tags: string[] | null
}

export const WardrobeScreen: FC = () => {
  const [garments, setGarments] = useState<Garment[]>([])
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(false)

  const fetchGarments = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from("garments")
      .select("*")
      .order("created_at", { ascending: false })
  
    if (error) {
      console.error(error)
      setLoading(false)
      return
    }
  
    setGarments(data)
    setLoading(false)
  }
  
  useEffect(() => {
    fetchGarments()
  }, [])

  const pickAndUpload = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.7,
      allowsEditing: true, 
      base64: true,
    })

    if (result.canceled || !result.assets[0]) return

    const asset = result.assets[0]
    setUploading(true)

    try {
      // 1. Ask Claude to tag the image
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY!,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 300,
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "image",
                  source: {
                    type: "base64",
                    media_type: asset.mimeType as "image/jpeg" | "image/png" | "image/webp" | "image/gif",
                    data: asset.base64,
                  },
                },
                {
                  type: "text",
                  text: `Analyze this clothing item and respond with ONLY a JSON object, no other text:
{
  "name": "short name for the item",
  "category": "one of: tops, bottoms, shoes, outerwear, accessories, dresses",
  "color": "primary color",
  "tags": ["tag1", "tag2", "tag3"]
}`,
                },
              ],
            },
          ],
        }),
      })

      const aiData = await response.json()
      console.log("AI response:", JSON.stringify(aiData))  
      const raw = aiData.content[0].text.replace(/```json|```/g, "").trim()
      const tags = JSON.parse(raw)

      // 2. Upload image to Supabase storage
      const { data: { user } } = await supabase.auth.getUser()
      const fileName = `${user!.id}/${Date.now()}.jpg`
      const base64Data = asset.base64!

      const { error: uploadError } = await supabase.storage
        .from("garments")
        .upload(fileName, decode(base64Data), {
          contentType: "image/jpeg",
        })

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from("garments")
        .getPublicUrl(fileName)

      // 3. Save to database
      const { data, error: dbError } = await supabase
        .from("garments")
        .insert({
          user_id: user!.id,
          image_url: publicUrl,
          ...tags,
        })
        .select()
        .single()

      if (dbError) throw dbError

      setGarments((prev) => [data, ...prev])
    } catch (e) {
      console.error(e)
    } finally {
      setUploading(false)
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Wardrobe</Text>
      <FlatList
        data={garments}
        keyExtractor={(item) => item.id}
        numColumns={2}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image source={{ uri: item.image_url }} style={styles.image} />
            <Text style={styles.label}>{item.name}</Text>
            <Text style={styles.sub}>{item.category} · {item.color}</Text>
          </View>
        )}
        ListEmptyComponent={
          loading
            ? <ActivityIndicator style={{ marginTop: 80 }} />
            : <Text style={styles.empty}>No clothes yet. Tap + to add some.</Text>
        }
      />
      <Pressable style={styles.fab} onPress={pickAndUpload} disabled={uploading}>
        {uploading ? <ActivityIndicator color="#fff" /> : <Text style={styles.fabText}>+</Text>}
      </Pressable>
    </View>
  )
}

// decode base64 to binary for Supabase upload
function decode(base64: string): Uint8Array {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F1EB", paddingTop: 60 },
  title: {
    fontSize: 32,
    fontFamily: "playfairBold",
    paddingHorizontal: 20,
    marginBottom: 20,
    color: "#1A1614",
    letterSpacing: 0.5,
  },
  card: {
    flex: 1,
    maxWidth: "50%",  
    margin: 8,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#1A1614",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  image: { width: "100%", aspectRatio: 1 },
  label: {
    fontSize: 13,
    fontFamily: "nunitoBold",
    padding: 10,
    paddingBottom: 2,
    color: "#1A1614",
  },
  sub: {
    fontSize: 11,
    fontFamily: "nunitoRegular",
    color: "#A89E96",
    paddingHorizontal: 10,
    paddingBottom: 10,
    textTransform: "capitalize",
  },
  empty: {
    textAlign: "center",
    color: "#A89E96",
    marginTop: 80,
    fontSize: 15,
    fontFamily: "nunitoRegular",
  },
  fab: {
    position: "absolute",
    bottom: 32,
    right: 24,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#1A1614",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#1A1614",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  fabText: { color: "#fff", fontSize: 28, lineHeight: 32 },
})
