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
  ScrollView,
} from "react-native"
import { supabase } from "@/services/supabase"

interface Garment {
  id: string
  image_url: string
  name: string | null
  category: string | null
}

interface Outfit {
  id: string
  name: string
  garment_ids: string[]
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

function getWeekDays(): Date[] {
  const today = new Date()
  const days: Date[] = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() + i)
    days.push(d)
  }
  return days
}

function formatDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
}

export const PlanScreen: FC = () => {
  const [outfits, setOutfits] = useState<Outfit[]>([])
  const [garments, setGarments] = useState<Garment[]>([])
  const [plan, setPlan] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const weekDays = getWeekDays()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()

    const [outfitsRes, garmentsRes, planRes] = await Promise.all([
      supabase.from("outfits").select("*"),
      supabase.from("garments").select("id, image_url, name, category"),
      supabase
        .from("planned_outfits")
        .select("outfit_id, planned_date")
        .eq("user_id", user!.id),
    ])

    if (!outfitsRes.error) setOutfits(outfitsRes.data)
    if (!garmentsRes.error) setGarments(garmentsRes.data)
    if (!planRes.error) {
      const planMap: Record<string, string> = {}
      planRes.data.forEach((p) => {
        planMap[p.planned_date] = p.outfit_id
      })
      setPlan(planMap)
    }

    setLoading(false)
  }

  const assignOutfit = async (outfitId: string) => {
    if (!selectedDate) return

    const { data: { user } } = await supabase.auth.getUser()

    await supabase
      .from("planned_outfits")
      .upsert({
        user_id: user!.id,
        outfit_id: outfitId,
        planned_date: selectedDate,
      }, { onConflict: "user_id,planned_date" })

    setPlan((prev) => ({ ...prev, [selectedDate]: outfitId }))
    setModalVisible(false)
  }

  const removeOutfit = async (date: string) => {
    const { data: { user } } = await supabase.auth.getUser()

    await supabase
      .from("planned_outfits")
      .delete()
      .eq("user_id", user!.id)
      .eq("planned_date", date)

    setPlan((prev) => {
      const updated = { ...prev }
      delete updated[date]
      return updated
    })
  }

  const getOutfitForDate = (date: string): Outfit | undefined => {
    const outfitId = plan[date]
    return outfits.find((o) => o.id === outfitId)
  }

  const getGarmentsForOutfit = (garmentIds: string[]) =>
    garments.filter((g) => garmentIds.includes(g.id)).slice(0, 3)

  const isToday = (date: Date) => formatDate(date) === formatDate(new Date())

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Plan</Text>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={weekDays}
          keyExtractor={(item) => formatDate(item)}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => {
            const dateStr = formatDate(item)
            const outfit = getOutfitForDate(dateStr)
            const pieces = outfit ? getGarmentsForOutfit(outfit.garment_ids) : []
            const today = isToday(item)

            return (
              <Pressable
                style={[styles.dayCard, today && styles.todayCard]}
                onPress={() => {
                  setSelectedDate(dateStr)
                  setModalVisible(true)
                }}
                onLongPress={() => outfit && removeOutfit(dateStr)}
              >
                <View style={styles.dateBadge}>
                  <Text style={[styles.dayText, today && styles.todayText]}>
                    {DAYS[item.getDay()]}
                  </Text>
                  <Text style={[styles.dateText, today && styles.todayText]}>
                    {item.getDate()}
                  </Text>
                  <Text style={[styles.monthText, today && styles.todayText]}>
                    {MONTHS[item.getMonth()]}
                  </Text>
                </View>

                {outfit ? (
                  <View style={styles.outfitPreview}>
                    <View style={styles.pieceRow}>
                      {pieces.map((g) => (
                        <Image
                          key={g.id}
                          source={{ uri: g.image_url }}
                          style={styles.pieceImage}
                        />
                      ))}
                    </View>
                    <Text style={[styles.outfitName, today && styles.todayText]}>
                      {outfit.name}
                    </Text>
                    <Text style={[styles.holdText, today && styles.todaySubText]}>
                      Hold to remove
                    </Text>
                  </View>
                ) : (
                  <View style={styles.emptyOutfit}>
                    <Text style={[styles.emptyText, today && styles.todaySubText]}>
                      Tap to plan
                    </Text>
                  </View>
                )}
              </Pressable>
            )
          }}
        />
      )}

      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <Pressable onPress={() => setModalVisible(false)}>
              <Text style={styles.cancelBtn}>Cancel</Text>
            </Pressable>
            <Text style={styles.modalTitle}>Pick an Outfit</Text>
            <View style={{ width: 60 }} />
          </View>

          <ScrollView contentContainerStyle={{ padding: 16 }}>
            {outfits.length === 0 ? (
              <Text style={styles.noOutfits}>No outfits yet — create some in the Outfits tab!</Text>
            ) : (
              outfits.map((outfit) => {
                const pieces = getGarmentsForOutfit(outfit.garment_ids)
                return (
                  <Pressable
                    key={outfit.id}
                    style={styles.outfitOption}
                    onPress={() => assignOutfit(outfit.id)}
                  >
                    <View style={styles.optionImages}>
                      {pieces.map((g) => (
                        <Image
                          key={g.id}
                          source={{ uri: g.image_url }}
                          style={styles.optionImage}
                        />
                      ))}
                    </View>
                    <Text style={styles.optionName}>{outfit.name}</Text>
                  </Pressable>
                )
              })
            )}
          </ScrollView>
        </View>
      </Modal>
    </View>
  )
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
  dayCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    marginBottom: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    shadowColor: "#1A1614",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  todayCard: { backgroundColor: "#1A1614" },
  dateBadge: { 
    width: 52, 
    alignItems: "center" 
  },
  dayText: {
    fontSize: 11,
    fontFamily: "nunitoSemiBold",
    color: "#A89E96",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  dateText: {
    fontSize: 28,
    fontFamily: "playfairBold",
    color: "#1A1614",
    lineHeight: 32,
  },
  monthText: {
    fontSize: 11,
    fontFamily: "nunitoRegular",
    color: "#A89E96",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  todayText: { color: "#FFFFFF" },
  todaySubText: { color: "#A89E96" },
  outfitPreview: { flex: 1 },
  pieceRow: { 
    flexDirection: "row", 
    gap: 6, 
    marginBottom: 4 
  },
  pieceImage: { 
    width: 48, 
    height: 48, 
    borderRadius: 8 
  },
  outfitName: {
    fontSize: 13,
    fontFamily: "nunitoSemiBold",
    color: "#1A1614",
  },
  holdText: {
    fontSize: 10,
    fontFamily: "nunitoRegular",
    color: "#D9D3CC",
    marginTop: 2,
  },
  emptyOutfit: { flex: 1, justifyContent: "center" },
  emptyText: {
    fontSize: 14,
    fontFamily: "nunitoRegular",
    color: "#D9D3CC",
  },
  modal: { flex: 1, backgroundColor: "#F5F1EB" },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F0EDE8",
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: "playfairBold",
    color: "#1A1614",
  },
  cancelBtn: {
    fontSize: 15,
    fontFamily: "nunitoRegular",
    color: "#A89E96",
    width: 60,
  },
  noOutfits: {
    textAlign: "center",
    color: "#A89E96",
    fontFamily: "nunitoRegular",
    fontSize: 15,
    marginTop: 40,
  },
  outfitOption: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    shadowColor: "#1A1614",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  optionImages: { 
  flexDirection: "row", 
  gap: 4 
},
  optionImage: { 
    width: 52, 
    height: 52, 
    borderRadius: 8 
  },
  optionName: {
    fontSize: 16,
    fontFamily: "playfairBold",
    color: "#1A1614",
    flex: 1,
  },
})