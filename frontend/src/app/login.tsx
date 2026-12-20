import { View, Text, StyleSheet, Pressable } from "react-native"
import { useState } from "react"
import { useRouter, useLocalSearchParams } from "expo-router"
import { useDispatch } from "react-redux"
import { AuthLayout } from "@/components/auth/authLayout"
import { Button } from "@/components/button"
import { Input } from "@/components/input"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"
import { loginUser } from "@/services/authService"
import { saveToken } from "@/utils/tokenStorage"
import { getErrorMessage } from "@/utils/errorHandler"
import { setUser } from "@/features/auth/authSlice"
import { GoogleAuth } from "@/components/auth/googleAuth"


export default function Login() {

    const router = useRouter()
    const dispatch = useDispatch()
    const { redirect } = useLocalSearchParams()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    // login user
    const login = async () => {
        setError("")
        if (!email.trim() || !password) {
            setError("Please enter your email and password.")
            return
        }

        try {
            setLoading(true)

            const response = await loginUser({ email: email.trim().toLowerCase(), password })

            // save token and user details
            await saveToken(response.token)
            dispatch(setUser(response.user))

            // redirect the user after login
            if (response.user.role === "admin") {
                router.replace("/dashboard")
            } else if (redirect === "checkout") {
                router.replace("/checkout")
            } else {
                router.replace("/home")
            }

        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    return (
        <AuthLayout>
            <View style={styles.header}>
                <Text style={styles.heading}>Welcome back.</Text>
                <Text style={styles.description}>Sign in to your account.</Text>
            </View>

            <View style={styles.form}>
                <Input label="Email address" placeholder="example@gmail.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
                <Input label="Password" placeholder="Enter your password" value={password} onChangeText={setPassword} password autoCapitalize="none" />

                {error ? <Text style={styles.error}>{error}</Text> : null}

                <View style={styles.buttonContainer}>
                    <Button title="Sign In" onPress={login} loading={loading} disabled={loading} />
                </View>
            </View>

            <GoogleAuth loading={loading} setLoading={setLoading} />
            <View style={styles.footer}>
                <Text style={styles.footerText}>Don't have an account?</Text>
                <Pressable style={styles.linkButton} onPress={() => {
                    if (redirect === "checkout") {
                        router.push({ pathname: "/register", params: { redirect: "checkout" } })
                    } else {
                        router.push("/register")
                    }
                }} accessibilityRole="link">
                    <Text style={styles.link}>Create an account</Text>
                </Pressable>
            </View>
        </AuthLayout>
    )
}

const styles = StyleSheet.create({
    header: {
        gap: 8
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 32,
        lineHeight: 42,
        color: Colors.primary
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 14,
        lineHeight: 22,
        color: Colors.textSecondary
    },
    form: {
        gap: 18
    },
    buttonContainer: {
        marginTop: 8
    },
    error: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        lineHeight: 20,
        color: Colors.errorText
    },
    footer: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: 6
    },
    footerText: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary
    },
    linkButton: {
        minHeight: 44,
        justifyContent: "center"
    },
    link: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.primary
    }
})