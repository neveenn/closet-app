import { FC, useState } from "react"
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native"
import { useNavigation } from "@react-navigation/native"
import type { NativeStackNavigationProp } from "@react-navigation/native-stack"
import { useAuth } from "@/context/AuthContext"
import type { AppStackParamList } from "@/navigators/navigationTypes"

type NavigationProp = NativeStackNavigationProp<AppStackParamList>

export const LoginScreen: FC = () => {
  const navigation = useNavigation<NavigationProp>()
  const { login } = useAuth()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleLogin = async () => {
    setError(null)

    if (!email || !password) {
      setError("Please fill in all fields.")
      return
    }

    setLoading(true)
    const loginError = await login(email, password)
    if (loginError) {
      setError(loginError)
    }
    setLoading(false)
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.brand}>ChicWhirl</Text>
        <Text style={styles.tagline}>the art of curated style</Text>
      </View>

      <Text style={styles.title}>Welcome Back</Text>
      <Text style={styles.subtitle}>Sign in to your wardrobe</Text>

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <View style={styles.form}>
        <Text style={styles.label}>Email Address</Text>
        <TextInput
          style={styles.input}
          placeholder="name@example.com"
          placeholderTextColor="#D9D3CC"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoCorrect={false}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="••••••••"
          placeholderTextColor="#D9D3CC"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
      </View>

      <Pressable
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleLogin}
        disabled={loading}
      >
        {loading
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.buttonText}>Sign In</Text>
        }
      </Pressable>

      <Pressable onPress={() => navigation.navigate("Signup")}>
        <Text style={styles.signupLink}>
          Don't have an account? <Text style={styles.signupLinkBold}>Create one</Text>
        </Text>
      </Pressable>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F1EB" },
  content: { padding: 24, paddingTop: 80, paddingBottom: 40 },
  header: { alignItems: "center", marginBottom: 48 },
  brand: {
    fontSize: 42,
    fontFamily: "playfairBold",
    color: "#1A1614",
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 13,
    fontFamily: "nunitoRegular",
    color: "#A89E96",
    fontStyle: "italic",
    letterSpacing: 1,
    marginTop: 4,
  },
  title: {
    fontSize: 28,
    fontFamily: "playfairBold",
    color: "#1A1614",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    fontFamily: "nunitoRegular",
    color: "#A89E96",
    marginBottom: 32,
  },
  errorBox: {
    backgroundColor: "#F2D6CD",
    borderRadius: 10,
    padding: 14,
    marginBottom: 20,
  },
  errorText: {
    fontSize: 14,
    fontFamily: "nunitoRegular",
    color: "#C03403",
  },
  form: { marginBottom: 24 },
  label: {
    fontSize: 12,
    fontFamily: "nunitoBold",
    color: "#6B6460",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    fontFamily: "nunitoRegular",
    color: "#1A1614",
    borderWidth: 1,
    borderColor: "#F0EDE8",
  },
  button: {
    backgroundColor: "#1A1614",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    marginBottom: 24,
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
  signupLink: {
    textAlign: "center",
    fontSize: 14,
    fontFamily: "nunitoRegular",
    color: "#A89E96",
  },
  signupLinkBold: {
    fontFamily: "nunitoBold",
    color: "#1A1614",
  },
})
