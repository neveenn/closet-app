import { FC } from "react"
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useAuth } from "@/context/AuthContext"

export const MeScreen: FC = () => {
  const { authEmail, logout } = useAuth()

  const initials = authEmail
    ? authEmail.slice(0, 2).toUpperCase()
    : "?"

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <Text style={styles.title}>My Profile</Text>

      {/* Avatar */}
      <View style={styles.avatarSection}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.email}>{authEmail}</Text>
        <Text style={styles.tagline}>The art of curated style</Text>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>Pieces</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>Outfits</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>Planned</Text>
        </View>
      </View>

      {/* Menu Items */}
      <View style={styles.menuSection}>
        <Text style={styles.menuHeader}>Account</Text>

        <Pressable style={styles.menuItem}>
          <Ionicons name="person-outline" size={20} color="#6B6460" />
          <Text style={styles.menuText}>Edit Profile</Text>
          <Ionicons name="chevron-forward" size={16} color="#D9D3CC" style={styles.menuChevron} />
        </Pressable>

        <Pressable style={styles.menuItem}>
          <Ionicons name="notifications-outline" size={20} color="#6B6460" />
          <Text style={styles.menuText}>Notifications</Text>
          <Ionicons name="chevron-forward" size={16} color="#D9D3CC" style={styles.menuChevron} />
        </Pressable>

        <Pressable style={styles.menuItem}>
          <Ionicons name="lock-closed-outline" size={20} color="#6B6460" />
          <Text style={styles.menuText}>Privacy</Text>
          <Ionicons name="chevron-forward" size={16} color="#D9D3CC" style={styles.menuChevron} />
        </Pressable>
      </View>

      <View style={styles.menuSection}>
        <Text style={styles.menuHeader}>Preferences</Text>

        <Pressable style={styles.menuItem}>
          <Ionicons name="color-palette-outline" size={20} color="#6B6460" />
          <Text style={styles.menuText}>Style Preferences</Text>
          <Ionicons name="chevron-forward" size={16} color="#D9D3CC" style={styles.menuChevron} />
        </Pressable>

        <Pressable style={styles.menuItem}>
          <Ionicons name="partly-sunny-outline" size={20} color="#6B6460" />
          <Text style={styles.menuText}>Weather Units</Text>
          <Ionicons name="chevron-forward" size={16} color="#D9D3CC" style={styles.menuChevron} />
        </Pressable>
      </View>

      {/* Logout */}
      <Pressable style={styles.logoutBtn} onPress={logout}>
        <Ionicons name="log-out-outline" size={20} color="#C03403" />
        <Text style={styles.logoutText}>Log Out</Text>
      </Pressable>

      <Text style={styles.version}>ChicWhirl v1.0.0</Text>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F1EB" },
  content: { paddingBottom: 40 },
  title: {
    fontSize: 32,
    fontFamily: "playfairBold",
    paddingHorizontal: 24,
    paddingTop: 150,
    marginBottom: 32,
    color: "#1A1614",
    letterSpacing: 0.5,
  },
  avatarSection: {
    alignItems: "center",
    marginBottom: 32,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "#1A1614",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 32,
    fontFamily: "playfairBold",
    color: "#FAF8F5",
  },
  email: {
    fontSize: 15,
    fontFamily: "nunitoSemiBold",
    color: "#1A1614",
    marginBottom: 4,
  },
  tagline: {
    fontSize: 13,
    fontFamily: "nunitoRegular",
    color: "#A89E96",
    fontStyle: "italic",
  },
  statsRow: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    marginHorizontal: 24,
    borderRadius: 16,
    padding: 20,
    marginBottom: 32,
    shadowColor: "#1A1614",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  statItem: { 
    flex: 1, 
    alignItems: "center" 
  },
  statNumber: {
    fontSize: 24,
    fontFamily: "playfairBold",
    color: "#1A1614",
  },
  statLabel: {
    fontSize: 12,
    fontFamily: "nunitoRegular",
    color: "#A89E96",
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: "#F0EDE8",
  },
  menuSection: {
    marginHorizontal: 24,
    marginBottom: 24,
  },
  menuHeader: {
    fontSize: 11,
    fontFamily: "nunitoBold",
    color: "#A89E96",
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginBottom: 8,
    marginLeft: 4,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 2,
    gap: 12,
    shadowColor: "#1A1614",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  menuText: {
    flex: 1,
    fontSize: 15,
    fontFamily: "nunitoRegular",
    color: "#1A1614",
  },
  menuChevron: { marginLeft: "auto" },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 24,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    gap: 12,
    marginBottom: 24,
    shadowColor: "#1A1614",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  logoutText: {
    fontSize: 15,
    fontFamily: "nunitoSemiBold",
    color: "#C03403",
  },
  version: {
    textAlign: "center",
    fontSize: 12,
    fontFamily: "nunitoRegular",
    color: "#D9D3CC",
  },
})