import { View, Text, ScrollView, StyleSheet, Pressable, useWindowDimensions } from "react-native"
import { useState, useEffect } from "react"
import { useRouter } from "expo-router"
import { useDispatch, useSelector } from "react-redux"
import { RootState } from "@/store/store"
import { updateUser, logout } from "@/features/auth/authSlice"
import { UpdateUser } from "@/types/user"
import { updateUserProfile } from "@/services/authService"
import { removeToken } from "@/utils/tokenStorage"
import { getErrorMessage } from "@/utils/errorHandler"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"
import { Input } from "@/components/input"
import { AddressInput } from "@/components/customer/addressInput"
import { Button } from "@/components/button"
import { ConfirmDialog } from "@/components/admin/confirmDialog"


export default function Profile() {

    const router = useRouter()
    const dispatch = useDispatch()
    const { width } = useWindowDimensions()
    const isDesktop = width >= 1000
    const user = useSelector((state: RootState) => state.auth.user)
    const [editing, setEditing] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [message, setMessage] = useState("")
    const [showLogoutDialog, setShowLogoutDialog] = useState(false)

    const [form, setForm] = useState<Omit<UpdateUser, "email">>({
        first_name: "",
        last_name: "",
        phone_number: "",
        address: "",
        latitude: null,
        longitude: null
    })

    // populate the form with customer details
    useEffect(() => {
        if (user) {
            setForm({
                first_name: user.first_name,
                last_name: user.last_name,
                phone_number: user.phone_number,
                address: user.address || "",
                latitude: user.latitude ?? null,
                longitude: user.longitude ?? null
            })
        }
    }, [user])

    // update form fields
    const changeForm = (field: "first_name" | "last_name" | "phone_number", value: string) => {
        setForm(previous => ({ ...previous, [field]: value }))
    }
    // update customer information
    const updateInformation = async () => {
        if (!user) return
        setError("")
        setMessage("")
        if (!form.first_name.trim() || !form.last_name.trim() || !form.phone_number.trim() || !form.address.trim()) {
            setError("Please complete all fields.")
            return
        }
        try {
            setLoading(true)
            const response = await updateUserProfile({
                first_name: form.first_name.trim(),
                last_name: form.last_name.trim(),
                email: user.email,
                phone_number: form.phone_number.trim(),
                address: form.address.trim(),
                latitude: form.latitude,
                longitude: form.longitude
            })
            dispatch(updateUser(response.user))
            setEditing(false)
            setMessage("Profile updated successfully.")

        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    // cancel editing and restore original details
    const cancelInfo = () => {
        if (!user) return
        setForm({
            first_name: user.first_name,
            last_name: user.last_name,
            phone_number: user.phone_number,
            address: user.address || "",
            latitude: user.latitude ?? null,
            longitude: user.longitude ?? null
        })

        setEditing(false)
        setError("")
    }
    // log the customer out
    const logoutUser = async () => {
        try {
            setError("")
            await removeToken()
            dispatch(logout())
            router.replace("/login")
        } catch (error) {
            setError(getErrorMessage(error))
        }
    }

    if (!user) {
        return (
            <View style={styles.guestContainer}>
                <Text style={styles.heading}>My Profile</Text>
                <Text style={styles.description}>Sign in or create an account to manage your profile.</Text>
                <Button title="Sign In" onPress={() => router.push("/login")} />
                <Button title="Create Account" outlined onPress={() => router.push("/register")} />

            </View>
        )
    }

    return (
        <>
            <ScrollView style={styles.container} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                <View style={[styles.content, isDesktop && styles.desktopContent]}>
                    <View style={styles.header}>
                        <Text style={[styles.heading, isDesktop && styles.desktopHeading]}>My Profile</Text>
                    </View>
                    <View style={styles.profileCard}>
                        <View style={styles.avatar}>
                            <Text style={styles.initials}>
                                {user.first_name.charAt(0).toUpperCase()}{user.last_name.charAt(0).toUpperCase()}
                            </Text>
                        </View>
                        <View style={styles.profileDetails}>
                            <Text style={styles.name}>{user.first_name} {user.last_name}</Text>
                            <Text style={styles.description}>{user.email}</Text>
                        </View>
                    </View>
                    {/* personal information */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Personal Information</Text>
                            {!editing && (
                                <Pressable style={styles.editButton} accessibilityRole="button" onPress={() => {
                                    setEditing(true)
                                    setMessage("")
                                    setError("")
                                }}>
                                    <Text style={styles.link}>Edit Profile</Text>
                                </Pressable>
                            )}
                        </View>
                        {editing ? (
                            <>
                                <Input label="First Name" value={form.first_name} onChangeText={value => changeForm("first_name", value)} editable={!loading} />
                                <Input label="Last Name" value={form.last_name} onChangeText={value => changeForm("last_name", value)} editable={!loading} />
                                <Input label="Email Address" value={user.email} editable={false} />
                                <Input label="Contact Number" value={form.phone_number} onChangeText={value => changeForm("phone_number", value)} editable={!loading} keyboardType="phone-pad" maxLength={10} />
                                <AddressInput value={form.address} onChange={location => setForm(previous => ({ ...previous, address: location.address, latitude: location.latitude, longitude: location.longitude }))} editable={!loading} />
                                <View style={styles.buttons}>
                                    {error !== "" && <Text style={styles.error}>{error}</Text>}
                                    <Button title="Save Changes" onPress={updateInformation} loading={loading} disabled={loading} />
                                    <Button title="Cancel" outlined onPress={cancelInfo} disabled={loading} />
                                </View>
                            </>
                        ) : (
                            <>
                                <View style={styles.field}>
                                    <Text style={styles.fieldLabel}>First Name</Text>
                                    <Text style={styles.fieldValue}>{user.first_name}</Text>
                                </View>
                                <View style={styles.field}>
                                    <Text style={styles.fieldLabel}>Last Name</Text>
                                    <Text style={styles.fieldValue}>{user.last_name}</Text>
                                </View>
                                <View style={styles.field}>
                                    <Text style={styles.fieldLabel}>Email Address</Text>
                                    <Text style={styles.fieldValue}>{user.email}</Text>
                                </View>
                                <View style={styles.field}>
                                    <Text style={styles.fieldLabel}>Contact Number</Text>
                                    <Text style={styles.fieldValue}>{user.phone_number}</Text>
                                </View>
                                <View style={styles.field}>
                                    <Text style={styles.fieldLabel}>Delivery Address</Text>
                                    <Text style={styles.fieldValue}>{user.address || "Not provided"}</Text>
                                </View>
                            </>
                        )}

                        {message !== "" && <Text style={styles.success}>{message}</Text>}

                    </View>

                    {/* account settings */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Account Settings</Text>
                        <Pressable style={({ pressed }) => [styles.setting, pressed && styles.pressed]} accessibilityRole="button" onPress={() => router.push("/paymentMethods")}>
                            <View style={styles.settingDetails}>
                                <Text style={styles.settingTitle}>Payment Methods</Text>
                            </View>
                            <Text style={styles.link}>Manage</Text>
                        </Pressable>
                        <View style={styles.divider} />
                        <Pressable style={({ pressed }) => [styles.setting, pressed && styles.pressed]} accessibilityRole="button" onPress={() => router.push("/orders")}>
                            <View style={styles.settingDetails}>
                                <Text style={styles.settingTitle}>Order History</Text>
                            </View>
                            <Text style={styles.link}>View</Text>
                        </Pressable>
                        {user.has_password && (
                            <>
                                <View style={styles.divider} />
                                <Pressable style={({ pressed }) => [styles.setting, pressed && styles.pressed]} accessibilityRole="button" onPress={() => router.push("/changePassword")}>
                                    <View style={styles.settingDetails}>
                                        <Text style={styles.settingTitle}>Change Password</Text>
                                    </View>
                                    <Text style={styles.link}>Update</Text>
                                </Pressable>
                            </>
                        )}
                    </View>
                    {/* logout */}
                    <Pressable style={styles.logoutButton} onPress={() => setShowLogoutDialog(true)} disabled={loading} accessibilityRole="button">
                        <Text style={styles.logoutText}>Sign Out</Text>
                    </Pressable>
                    {!editing && error !== "" && <Text style={styles.error}>{error}</Text>}
                </View>
            </ScrollView>
            {/* logout confirmation */}
            {showLogoutDialog && (
                <ConfirmDialog visible={showLogoutDialog} title="Sign Out" message="Are you sure you want to sign out of your account?" onConfirm={() => {
                    setShowLogoutDialog(false)
                    logoutUser()
                }} onCancel={() => setShowLogoutDialog(false)} loading={false} />
            )}
        </>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background
    },
    content: {
        width: "100%",
        maxWidth: 800,
        alignSelf: "center",
        padding: 16,
        gap: 24
    },
    desktopContent: {
        paddingHorizontal: 24,
        paddingVertical: 32
    },
    header: {
        gap: 8
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 34,
        color: Colors.primary
    },
    desktopHeading: {
        fontSize: 42
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary
    },
    profileCard: {
        backgroundColor: Colors.background,
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        padding: 18,
        gap: 18
    },
    avatar: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: Colors.primary,
        justifyContent: "center",
        alignItems: "center"
    },
    initials: {
        fontFamily: Fonts.headingBold,
        fontSize: 27,
        color: Colors.secondary
    },
    profileDetails: {
        flex: 1,
        minWidth: 0,
        gap: 6
    },
    name: {
        fontFamily: Fonts.headingBold,
        fontSize: 23,
        color: Colors.primary
    },
    section: {
        backgroundColor: Colors.background,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        padding: 18,
        gap: 20
    },
    sectionHeader: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10
    },
    sectionTitle: {
        fontFamily: Fonts.headingBold,
        fontSize: 21,
        color: Colors.primary
    },
    editButton: {
        minHeight: 44,
        justifyContent: "center"
    },
    field: {
        gap: 5
    },
    fieldLabel: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.textSecondary
    },
    fieldValue: {
        fontFamily: Fonts.medium,
        fontSize: 14,
        color: Colors.text
    },
    link: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.primary
    },
    buttons: {
        gap: 12
    },
    setting: {
        flexDirection: "row",
        minHeight: 48,
        alignItems: "center",
        gap: 14
    },
    pressed: {
        opacity: 0.7
    },
    settingDetails: {
        flex: 1,
        gap: 5
    },
    settingTitle: {
        fontFamily: Fonts.medium,
        fontSize: 14,
        color: Colors.text
    },
    divider: {
        height: 1,
        backgroundColor: Colors.border
    },
    logoutButton: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 12,
        borderWidth: 1,
        borderColor: Colors.error,
        borderRadius: 6,
        minHeight: 48,
        padding: 14
    },
    logoutText: {
        fontFamily: Fonts.medium,
        fontSize: 14,
        color: Colors.error
    },
    success: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.success
    },
    error: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.error
    },
    guestContainer: {
        flex: 1,
        width: "100%",
        maxWidth: 450,
        alignSelf: "center",
        justifyContent: "center",
        padding: 24,
        gap: 20
    }
})
