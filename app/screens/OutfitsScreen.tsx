import { FC, useState, useEffect } from "react"
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  Modal,
  TextInput,
  ScrollView,
} from "react-native"
import { supabase } from "@/services/supabase"

interface Garment {
  id: string
  image_url: string
  name: string | null
  category: string | null
  color: string | null
}

interface Outfit {
  id: string
  name: string
  occasion: string | null
  garment_ids: string[]
}

export const OutfitsScreen: FC = () => {
  const [outfits, setOutfits] = useState<Outfit[]>([])
  const [garments, setGarments] = useState<Garment[]>([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [outfitName, setOutfitName] = useState("")
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchOutfits()
    fetchGarments()
  }, [])

  const fetchOutfits = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from("outfits")
      .select("*")
      .order("created_at", { ascending: false })
    if (!error) setOutfits(data)
    setLoading(false)
  }

  const fetchGarments = async () => {
    const { data, error } = await supabase
      .from("garments")
      .select("id, image_url, name, category, color")
      .order("created_at", { ascending: false })
    if (!error) setGarments(data)
  }

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    )
  }

  const saveOutfit = async () => {
    if (!outfitName.trim() || selectedIds.length === 0) return
    setSaving(true)

    const { data: { user } } = await supabase.auth.getUser()

    const { data, error } = await supabase
      .from("outfits")
      .insert({
        user_id: user!.id,
        name: outfitName.trim(),
        garment_ids: selectedIds,
      })
      .select()
      .single()

    if (!error) {
      setOutfits((prev) => [data, ...prev])
      setModalVisible(false)
      setOutfitName("")
      setSelectedIds([])
    }

    setSaving(false)
  }

  const getGarmentsForOutfit = (garmentIds: string[]) =>
    garments.filter((g) => garmentIds.includes(g.id)).slice(0, 4)

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Outfits</Text>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 80 }} />
      ) : (
        <FlatList
          data={outfits}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => {
            const pieces = getGarmentsForOutfit(item.garment_ids)
            return (
              <View style={styles.outfitCard}>
                <View style={styles.collage}>
                  {pieces.map((g) => (
                    <Image
                      key={g.id}
                      source={{ uri: g.image_url }}
                      style={styles.collageImage}
                    />
                  ))}
                </View>
                <View style={styles.outfitInfo}>
                  <Text style={styles.outfitName}>{item.name}</Text>
                  <Text style={styles.outfitSub}>{item.garment_ids.length} pieces</Text>
                </View>
              </View>
            )
          }}
          ListEmptyComponent={
            <Text style={styles.empty}>No outfits yet. Tap + to create one.</Text>
          }
        />
      )}

      {/* Create Outfit Modal */}
      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <Pressable onPress={() => setModalVisible(false)}>
              <Text style={styles.cancelBtn}>Cancel</Text>
            </Pressable>
            <Text style={styles.modalTitle}>New Outfit</Text>
            <Pressable onPress={saveOutfit} disabled={saving}>
              <Text style={styles.saveBtn}>{saving ? "Saving..." : "Save"}</Text>
            </Pressable>
          </View>

          <TextInput
            style={styles.nameInput}
            placeholder="Outfit name..."
            value={outfitName}
            onChangeText={setOutfitName}
          />

          <Text style={styles.pickLabel}>Pick your pieces:</Text>
          <ScrollView contentContainerStyle={styles.garmentGrid}>
            {garments.map((g) => {
              const selected = selectedIds.includes(g.id)
              return (
                <Pressable
                  key={g.id}
                  onPress={() => toggleSelect(g.id)}
                  style={[styles.garmentThumb, selected && styles.garmentSelected]}
                >
                  <Image source={{ uri: g.image_url }} style={styles.thumbImage} />
                  {selected && (
                    <View style={styles.checkBadge}>
                      <Text style={styles.checkText}>✓</Text>
                    </View>
                  )}
                </Pressable>
              )
            })}
          </ScrollView>
        </View>
      </Modal>

      <Pressable style={styles.fab} onPress={() => setModalVisible(true)}>
        <Text style={styles.fabText}>+</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5", paddingTop: 60 },
  title: { fontSize: 28, fontWeight: "700", paddingHorizontal: 16, marginBottom: 16 },
  outfitCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 16,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    gap: 12,
  },
  collage: { flexDirection: "row", flexWrap: "wrap", width: 80, height: 80, gap: 2 },
  collageImage: { width: 38, height: 38, borderRadius: 4 },
  outfitInfo: { flex: 1 },
  outfitName: { fontSize: 16, fontWeight: "600" },
  outfitSub: { fontSize: 13, color: "#888", marginTop: 2 },
  empty: { textAlign: "center", color: "#aaa", marginTop: 80, fontSize: 16 },
  fab: {
    position: "absolute", bottom: 32, right: 24,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: "#000", justifyContent: "center", alignItems: "center",
  },
  fabText: { color: "#fff", fontSize: 28, lineHeight: 32 },
  modal: { flex: 1, backgroundColor: "#f5f5f5" },
  modalHeader: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    padding: 16, backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: "#eee",
  },
  modalTitle: { fontSize: 16, fontWeight: "600" },
  cancelBtn: { fontSize: 16, color: "#888" },
  saveBtn: { fontSize: 16, fontWeight: "600", color: "#000" },
  nameInput: {
    backgroundColor: "#fff", margin: 16, padding: 14,
    borderRadius: 10, fontSize: 16, borderWidth: 1, borderColor: "#eee",
  },
  pickLabel: { fontSize: 14, fontWeight: "600", paddingHorizontal: 16, marginBottom: 8, color: "#555" },
  garmentGrid: { flexDirection: "row", flexWrap: "wrap", padding: 8 },
  garmentThumb: { width: "30%", margin: "1.5%", borderRadius: 10, overflow: "hidden", borderWidth: 2, borderColor: "transparent" },
  garmentSelected: { borderColor: "#000" },
  thumbImage: { width: "100%", aspectRatio: 1 },
  checkBadge: {
    position: "absolute", top: 6, right: 6,
    backgroundColor: "#000", borderRadius: 12, width: 24, height: 24,
    justifyContent: "center", alignItems: "center",
  },
  checkText: { color: "#fff", fontSize: 12, fontWeight: "700" },
})