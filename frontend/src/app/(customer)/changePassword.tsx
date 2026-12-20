import { View, Text, ScrollView, StyleSheet, Pressable } from "react-native"
import { useState } from "react"
import { useRouter } from "expo-router"
import { ArrowLeft } from "lucide-react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"
import { Input } from "@/components/input"
import { Button } from "@/components/button"
import { PasswordRequirements } from "@/components/auth/passwordRequirements"
import { RequireAuth } from "@/components/auth/requireAuth"
import { ChangePassword as ChangePasswordType } from "@/types/user"
import { changePassword } from "@/services/authService"
import { getErrorMessage } from "@/utils/errorHandler"

function ChangePasswordContent() {

    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [message, setMessage] = useState("")
    const [passwordFocused, setPasswordFocused] = useState(false)
    const [form, setForm] = useState<ChangePasswordType>({
        current_password: "",
        new_password: "",
        confirm_password: ""
    })

    // update form fields
    const changeFields = (field: keyof ChangePasswordType, value: string) => {
        setForm(previous => ({ ...previous, [field]: value }))
        setError("")
        setMessage("")
    }

    // update the user's password
    const updatePassword = async () => {
        setError("")
        setMessage("")

        if (!form.current_password || !form.new_password || !form.confirm_password) {
            setError("Please complete all fields.")
            return
        }

        if (form.new_password !== form.confirm_password) {
            setError("Passwords do not match.")
            return
        }

        if (form.current_password === form.new_password) {
            setError("New password cannot be the same as the current password.")
            return
        }

        try {
            setLoading(true)
            const response = await changePassword(form)

            setMessage(response.message)
            setForm({
                current_password: "",
                new_password: "",
                confirm_password: ""
            })
        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <View style={styles.content}>
                <Pressable style={styles.backButton} onPress={() => router.replace("/profile")} disabled={loading}>
                    <ArrowLeft size={20} color={Colors.primary} />
                    <Text style={styles.link}>Back to Profile</Text>
                </Pressable>
                <View style={styles.header}>
                    <Text style={styles.heading}>Change Password</Text>
                    <Text style={styles.description}>Update your password to keep your account secure.</Text>
                </View>
                <View style={styles.form}>
                    <Input label="Current password" placeholder="Enter your current password" value={form.current_password} onChangeText={value => changeFields("current_password", value)} password autoCapitalize="none" editable={!loading} />
                    <View style={styles.passwordContainer}>
                        <Input label="New password" placeholder="Enter your new password" value={form.new_password} onChangeText={value => changeFields("new_password", value)} password autoCapitalize="none" editable={!loading} onFocus={() => setPasswordFocused(true)} onBlur={() => setPasswordFocused(false)} />
                        {passwordFocused && <PasswordRequirements />}
                    </View>
                    <Input label="Confirm password" placeholder="Confirm your new password" value={form.confirm_password} onChangeText={value => changeFields("confirm_password", value)} password autoCapitalize="none" editable={!loading} />

                    {error !== "" && <Text style={styles.error}>{error}</Text>}
                    {message !== "" && <Text style={styles.success}>{message}</Text>}

                    <Button title="Update Password" onPress={updatePassword} loading={loading} disabled={loading} />
                    <Button title={message ? "Back to Profile" : "Cancel"} outlined onPress={() => router.replace("/profile")} disabled={loading} />
                </View>
            </View>
        </ScrollView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background
    },
    content: {
        width: "100%",
        maxWidth: 600,
        alignSelf: "center",
        padding: 24,
        gap: 24
    },
    backButton: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: 10
    },
    link: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.primary
    },
    header: {
        gap: 8
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 36,
        color: Colors.primary
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary
    },
    form: {
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        padding: 24,
        gap: 18
    },
    passwordContainer: {
        gap: 8
    },
    error: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.error
    },
    success: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.success
    }
})

export default function ChangePassword() {
    return (
        <RequireAuth>
            <ChangePasswordContent />
        </RequireAuth>
    )
}