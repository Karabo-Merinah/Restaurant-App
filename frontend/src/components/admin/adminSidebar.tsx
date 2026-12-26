import { View, Text, Pressable, ScrollView, StyleSheet } from "react-native"
import { useRouter, usePathname } from "expo-router"
import { useDispatch } from "react-redux"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"
import { removeToken } from "@/utils/tokenStorage"
import { logout } from "@/features/auth/authSlice"
import { useState } from "react"
import { ConfirmDialog } from "@/components/admin/confirmDialog"

const navigation = [
    { name: "Dashboard", route: "/dashboard" },
    { name: "Restaurant", route: "/manageRestaurant" },
    { name: "Categories", route: "/manageCategories" },
    { name: "Menu Items", route: "/manageMenu" },
    { name: "Sides", route: "/manageSides" },
    { name: "Extras", route: "/manageExtras" },
    { name: "Orders", route: "/manageOrders" }
] as const

interface AdminSidebarProps {
    onClose?: () => void
}

export const AdminSidebar = ({ onClose }: AdminSidebarProps) => {
    const router = useRouter()
    const pathname = usePathname()
    const dispatch = useDispatch()
    const [showLogoutDialog, setShowLogoutDialog] = useState(false)

    const logoutAdmin = async () => {
        await removeToken()
        dispatch(logout())
        router.replace("/login")
    }

    return (
        <View style={styles.container}>
            <View style={styles.brand}>
                <Text style={styles.logo}>Terra & Thyme</Text>
                <Text style={styles.subtitle}>Admin Portal</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.navigation}>
                <Text style={styles.label}>MANAGEMENT</Text>

                {navigation.map(item => {
                    const active =
                        pathname === item.route ||
                        (item.route === "/manageMenu" && pathname === "/manageMenuOptions") ||
                        (item.route === "/manageOrders" && pathname === "/manageOrderDetails")

                    return (
                        <Pressable
                            key={item.name}
                            style={[styles.navItem, active && styles.activeItem]}
                            onPress={() => {
                                router.replace(item.route)
                                onClose?.()
                            }}
                        >
                            <Text style={[styles.navText, active && styles.activeText]}>
                                {item.name}
                            </Text>
                        </Pressable>
                    )
                })}
            </ScrollView>

            <Pressable style={styles.logout} onPress={() => setShowLogoutDialog(true)}>
                <Text style={styles.logoutText}>Sign Out</Text>
            </Pressable>

            <ConfirmDialog
                visible={showLogoutDialog}
                title="Sign Out"
                message="Are you sure you want to sign out of your account?"
                onConfirm={() => {
                    setShowLogoutDialog(false)
                    logoutAdmin()
                }}
                onCancel={() => setShowLogoutDialog(false)}
                loading={false}
            />
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        width: 260,
        flex: 1,
        backgroundColor: Colors.background,
        borderRightWidth: 1,
        borderRightColor: Colors.border,
        padding: 20,
        gap: 30
    },
    brand: {
        paddingVertical: 16,
        gap: 6
    },
    logo: {
        fontFamily: Fonts.headingBold,
        fontSize: 25,
        color: Colors.primary
    },
    subtitle: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.textSecondary
    },
    navigation: {
        gap: 8
    },
    label: {
        fontFamily: Fonts.medium,
        fontSize: 10,
        color: Colors.textSecondary,
        marginBottom: 10
    },
    navItem: {
        minHeight: 48,
        justifyContent: "center",
        paddingHorizontal: 14,
        borderRadius: 4
    },
    activeItem: {
        backgroundColor: Colors.primary
    },
    navText: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.textSecondary
    },
    activeText: {
        color: Colors.secondary
    },
    logout: {
        minHeight: 48,
        justifyContent: "center",
        paddingHorizontal: 14,
        borderTopWidth: 1,
        borderTopColor: Colors.border
    },
    logoutText: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.error
    }
})