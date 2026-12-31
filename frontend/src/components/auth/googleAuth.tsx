import { View, Text, Modal, ScrollView, StyleSheet, Platform } from "react-native"
import { useState } from "react"
import { useRouter, useLocalSearchParams } from "expo-router"
import { useDispatch } from "react-redux"
import { GoogleButton } from "@/components/auth/googleButton"
import { Input } from "@/components/input"
import { AddressInput } from "@/components/customer/addressInput"
import { Button } from "@/components/button"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"
import { GoogleLoginUser, GoogleRegisterUser } from "@/types/user"
import { googleAuth } from "@/services/authService"
import { saveToken } from "@/utils/tokenStorage"
import { setUser } from "@/features/auth/authSlice"
import { getErrorMessage } from "@/utils/errorHandler"
import { isRunningInExpoGo } from "expo"


interface GoogleAuthProps {
    loading: boolean
    setLoading: (value: boolean) => void
}

export const GoogleAuth = ({ loading, setLoading }: GoogleAuthProps) => {

    const router = useRouter()
    const dispatch = useDispatch()
    const { redirect } = useLocalSearchParams()
    const [error, setError] = useState("")
    const [showProfile, setShowProfile] = useState(false)
    const [email, setEmail] = useState("")
    const [form, setForm] = useState<GoogleRegisterUser>({
        idToken: "",
        first_name: "",
        last_name: "",
        phone_number: "",
        address: "",
        latitude: null,
        longitude: null
    })

    // authenticate Google user
    const authenticate = async (data: GoogleLoginUser | GoogleRegisterUser) => {
        if (loading) return

        try {
            setLoading(true)
            setError("")

            const response = await googleAuth(data)

            // request additional details from new users
            if ("requiresProfile" in response) {
                setEmail(response.email)
                setForm({
                    idToken: data.idToken,
                    first_name: response.first_name,
                    last_name: response.last_name,
                    phone_number: "",
                    address: "",
                    latitude: null,
                    longitude: null
                })
                setShowProfile(true)
                return
            }

            // save token and user details
            await saveToken(response.token)
            dispatch(setUser(response.user))
            setShowProfile(false)
            setForm({ idToken: "", first_name: "", last_name: "", phone_number: "", address: "", latitude: null, longitude: null })

            // redirect the customer
            if (redirect === "checkout") {
                if ("first_name" in data) {
                    router.replace({ pathname: "/paymentMethods", params: { setup: "true", redirect: "checkout" } })
                } else {
                    router.replace("/checkout")
                }
            } else {
                router.replace("/home")
            }
        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    // update customer details
    const changeFields = (field: keyof Omit<GoogleRegisterUser, "latitude" | "longitude">, value: string) => {
        setForm(previous => ({ ...previous, [field]: value }))
    }

    // complete customer registration
    const completeProfile = () => {
        if (!form.first_name.trim() || !form.last_name.trim() || !form.phone_number.trim() || !form.address.trim()) {
            setError("Please complete all fields.")
            return
        }

        authenticate(form)
    }

    // cancel registration
    const cancelRegistration = () => {
        setShowProfile(false)
        setError("")
        setEmail("")
        setForm({ idToken: "", first_name: "", last_name: "", phone_number: "", address: "", latitude: null, longitude: null })
    }

    if (Platform.OS !== "web" && Platform.OS !== "android") {
        return null
    }

    if (Platform.OS === "android" && isRunningInExpoGo()) {
        return null
    }

    return (
        <View style={styles.container}>
            <View style={styles.separator}>
                <View style={styles.line} />
                <Text style={styles.description}>or</Text>
                <View style={styles.line} />
            </View>

            <View pointerEvents={loading ? "none" : "auto"} style={{ opacity: loading ? 0.5 : 1 }}>
                <GoogleButton onSuccess={idToken => authenticate({ idToken })} onError={setError} />
            </View>

            {!showProfile && error !== "" && <Text style={styles.error}>{error}</Text>}

            <Modal visible={showProfile} transparent animationType="fade" onRequestClose={() => {
                if (!loading) cancelRegistration()
            }}>
                <ScrollView contentContainerStyle={styles.overlay} keyboardShouldPersistTaps="handled">
                    <View style={styles.content}>
                        <Text style={styles.heading}>Complete Your Profile</Text>
                        <Text style={styles.description}>{email}</Text>
                        <Input label="First name" value={form.first_name} onChangeText={value => changeFields("first_name", value)} editable={!loading} autoCapitalize="words" />
                        <Input label="Last name" value={form.last_name} onChangeText={value => changeFields("last_name", value)} editable={!loading} autoCapitalize="words" />
                        <Input label="Phone number" placeholder="0123456789" value={form.phone_number} onChangeText={value => changeFields("phone_number", value)} editable={!loading} keyboardType="phone-pad" maxLength={10} />
                        <AddressInput label="Delivery address" value={form.address} onChange={location => setForm(previous => ({ ...previous, ...location }))} editable={!loading} />

                        {error !== "" && <Text style={styles.error}>{error}</Text>}

                        <Button title="Complete Registration" onPress={completeProfile} loading={loading} disabled={loading} />
                        <Button title="Cancel" outlined onPress={cancelRegistration} disabled={loading} />
                    </View>
                </ScrollView>
            </Modal>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        gap: 14
    },
    separator: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12
    },
    line: {
        flex: 1,
        height: 1,
        backgroundColor: Colors.border
    },
    overlay: {
        flexGrow: 1,
        backgroundColor: "rgba(0,0,0,0.7)",
        justifyContent: "center",
        alignItems: "center",
        padding: 24
    },
    content: {
        width: "100%",
        maxWidth: 450,
        backgroundColor: "#1D1D1D",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        padding: 24,
        gap: 16
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 28,
        color: Colors.primary
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary
    },
    error: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.error
    }
})
