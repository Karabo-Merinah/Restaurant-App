import { View, Text, StyleSheet, Pressable } from "react-native"
import { useState } from "react"
import { useRouter, useLocalSearchParams } from "expo-router"
import { useDispatch } from "react-redux"
import { AuthLayout } from "@/components/auth/authLayout"
import { Input } from "@/components/input"
import { AddressInput } from "@/components/customer/addressInput"
import { Button } from "@/components/button"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"
import { RegisterUser } from "@/types/user"
import { registerUser } from "@/services/authService"
import { saveToken } from "@/utils/tokenStorage"
import { getErrorMessage } from "@/utils/errorHandler"
import { setUser } from "@/features/auth/authSlice"
import { PasswordRequirements } from "@/components/auth/passwordRequirements"
import { GoogleAuth } from "@/components/auth/googleAuth"


export default function Register() {

    const router = useRouter()
    const dispatch = useDispatch()
    const { redirect } = useLocalSearchParams()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [passwordFocused, setPasswordFocused] = useState(false)

    const [form, setForm] = useState<RegisterUser>({
        first_name: "",
        last_name: "",
        email: "",
        phone_number: "",
        address: "",
        latitude: null,
        longitude: null,
        password: "",
        confirm_password: ""
    })

    // update form fields
    const changeFields = (field: keyof Omit<RegisterUser, "latitude" | "longitude">, value: string) => {
        setForm(previous => ({ ...previous, [field]: value }))
    }

    // register user
    const register = async () => {
        setError("")

        if (!form.first_name.trim() || !form.last_name.trim() || !form.email.trim() || !form.phone_number.trim() || !form.address.trim() || !form.password || !form.confirm_password) {
            setError("Please complete all fields.")
            return
        }

        if (form.password !== form.confirm_password) {
            setError("Passwords do not match.")
            return
        }

        try {
            setLoading(true)

            const response = await registerUser({
                ...form,
                first_name: form.first_name.trim(),
                last_name: form.last_name.trim(),
                email: form.email.trim().toLowerCase(),
                phone_number: form.phone_number.trim(),
                address: form.address.trim()
            })

            // save token and registered user
            await saveToken(response.token)
            dispatch(setUser(response.user))

            // redirect the customer after registration
            if (redirect === "checkout") {
                router.replace({ pathname: "/paymentMethods", params: { setup: "true", redirect: "checkout" } })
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
        <AuthLayout compact>
            <View style={styles.header}>
                <Text style={styles.heading}>Join our table.</Text>
                <Text style={styles.description}>Create your account to get started.</Text>
            </View>

            {/* registration form */}
            <View style={styles.form}>
                <Input label="First name" placeholder="Enter your first name" value={form.first_name} onChangeText={value => changeFields("first_name", value)} autoCapitalize="words" />
                <Input label="Last name" placeholder="Enter your last name" value={form.last_name} onChangeText={value => changeFields("last_name", value)} autoCapitalize="words" />
                <Input label="Email address" placeholder="example@gmail.com" value={form.email} onChangeText={value => changeFields("email", value)} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
                <Input label="Phone number" placeholder="0123456789" value={form.phone_number} onChangeText={value => changeFields("phone_number", value)} keyboardType="phone-pad" maxLength={10} />
                <AddressInput label="Delivery address" value={form.address} onChange={location => setForm(previous => ({ ...previous, ...location }))} editable={!loading} />

                <View style={styles.passwordContainer}>
                    <Input label="Password" placeholder="Enter your password" value={form.password} onChangeText={value => changeFields("password", value)} password autoCapitalize="none" onFocus={() => setPasswordFocused(true)} onBlur={() => setPasswordFocused(false)} />
                    {passwordFocused && <PasswordRequirements />}
                </View>

                <Input label="Confirm password" placeholder="Confirm your password" value={form.confirm_password} onChangeText={value => changeFields("confirm_password", value)} password autoCapitalize="none" />

                {error ? <Text style={styles.error}>{error}</Text> : null}

                <View style={styles.buttonContainer}>
                    <Button title="Create Account" onPress={register} loading={loading} disabled={loading} />
                </View>
            </View>

            <GoogleAuth loading={loading} setLoading={setLoading} />

            {/* login link */}
            <View style={styles.footer}>
                <Text style={styles.footerText}>Already have an account?</Text>
                <Pressable style={styles.linkButton} onPress={() => {
                    if (redirect === "checkout") {
                        router.replace({ pathname: "/login", params: { redirect: "checkout" } })
                    } else {
                        router.replace("/login")
                    }
                }} accessibilityRole="link">
                    <Text style={styles.link}>Sign In</Text>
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
        gap: 14
    },
    passwordContainer: {
        gap: 8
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
