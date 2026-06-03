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
import { supabase } from "@/services/supabase"
import { useAuth } from "@/context/AuthContext"
import type { AppStackParamList } from "@/navigators/navigationTypes"

type NavigationProp = NativeStackNavigationProp<AppStackParamList>

export const SignupScreen: FC = () => {
  const navigation = useNavigation<NavigationProp>()
  const { login } = useAuth()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSignup = async () => {
    setError(null)

    if (!email || !password || !confirmPassword) {
      setError("Please fill in all fields.")
      return
    }

    if (password !== confirmPassword) {
      setError("Passwords don't match.")
      return
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.")
      return
    }

    setLoading(true)

    const { error: signupError } = await supabase.auth.signUp({
      email,
      password,
    })

    if (signupError) {
      setError(signupError.message)
      setLoading(false)
      return
    }

    // Auto login after signup
    const loginError = await login(email, password)
    if (loginError) {
      setError(loginError)
      setLoading(false)
      return
    }

    setLoading(false)
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.brand}>ChicWhirl</Text>
        <Text style={styles.tagline}>the art of curated style</Text>
      </View>

      <Text style={styles.title}>Create Account</Text>
      <Text style={styles.subtitle}>Start building your digital wardrobe</Text>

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

        <Text style={styles.label}>Confirm Password</Text>
        <TextInput
          style={styles.input}
          placeholder="••••••••"
          placeholderTextColor="#D9D3CC"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
        />
      </View>

      <Pressable
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleSignup}
        disabled={loading}
      >
        {loading
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.buttonText}>Create Account</Text>
        }
      </Pressable>

      <Pressable onPress={() => navigation.navigate("Login")}>
        <Text style={styles.loginLink}>
          Already have an account? <Text style={styles.loginLinkBold}>Log in</Text>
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
  loginLink: {
    textAlign: "center",
    fontSize: 14,
    fontFamily: "nunitoRegular",
    color: "#A89E96",
  },
  loginLinkBold: {
    fontFamily: "nunitoBold",
    color: "#1A1614",
  },
})