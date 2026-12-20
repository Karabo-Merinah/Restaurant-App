import { View, Text, Pressable, ScrollView, StyleSheet } from "react-native"
import { useRouter, usePathname } from "expo-router"
import { useDispatch } from "react-redux"
import { LayoutDashboard, Store, Layers, Utensils, Salad, PlusCircle, ReceiptText, LogOut } from "lucide-react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"
import { removeToken } from "@/utils/tokenStorage"
import { logout } from "@/features/auth/authSlice"
import { useState } from "react"
import { ConfirmDialog } from "@/components/admin/confirmDialog"

const navigation = [
    { name: "Dashboard", route: "/dashboard", icon: LayoutDashboard },
    { name: "Restaurant", route: "/manageRestaurant", icon: Store },
    { name: "Categories", route: "/manageCategories", icon: Layers },
    { name: "Menu Items", route: "/manageMenu", icon: Utensils },
    { name: "Sides", route: "/manageSides", icon: Salad },
    { name: "Extras", route: "/manageExtras", icon: PlusCircle },
    { name: "Orders", route: "/manageOrders", icon: ReceiptText }
] as const

interface AdminSidebarProps {
    onClose?: () => void
}

export const AdminSidebar = ({ onClose }: AdminSidebarProps) => {

    const router = useRouter()
    const pathname = usePathname()
    const dispatch = useDispatch()
    const [showLogoutDialog, setShowLogoutDialog] = useState(false)

    // sign out the admin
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
                {navigation.map(item => {
                    const Icon = item.icon
                    const active = pathname === item.route || (item.route === "/manageMenu" && pathname === "/manageMenuOptions") || (item.route === "/manageOrders" && pathname === "/manageOrderDetails")

                    return (
                        <Pressable key={item.name} style={({ pressed }) => [styles.navItem, active && styles.activeItem, pressed && styles.pressed]} onPress={() => {
                            router.replace(item.route)
                            onClose?.()
                        }} accessibilityRole="link" accessibilityState={{ selected: active }}>
                            <Icon size={20} color={active ? Colors.secondary : Colors.textSecondary} />
                            <Text style={[styles.navText, active && styles.activeText]}>{item.name}</Text>
                        </Pressable>
                    )
                })}
            </ScrollView>

            <Pressable style={({ pressed }) => [styles.logout, pressed && styles.pressed]} onPress={() => setShowLogoutDialog(true)} accessibilityRole="button">
                <LogOut size={20} color={Colors.errorText} />
                <Text style={styles.logoutText}>Sign Out</Text>
            </Pressable>

            <ConfirmDialog visible={showLogoutDialog} title="Sign Out" message="Are you sure you want to sign out of your account?" onConfirm={() => {
                setShowLogoutDialog(false)
                logoutAdmin()
            }} onCancel={() => setShowLogoutDialog(false)} loading={false} />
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
        padding: 16,
        gap: 24
    },
    brand: {
        paddingHorizontal: 8,
        paddingVertical: 18,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
        gap: 6
    },
    logo: {
        fontFamily: Fonts.headingBold,
        fontSize: 24,
        color: Colors.primary
    },
    subtitle: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.textSecondary
    },
    navigation: {
        gap: 6
    },
    navItem: {
        minHeight: 48,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderRadius: 6,
        gap: 12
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
        color: Colors.secondary,
        fontFamily: Fonts.semiBold
    },
    logout: {
        minHeight: 48,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        padding: 14,
        borderTopWidth: 1,
        borderTopColor: Colors.border
    },
    logoutText: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.errorText
    },
    pressed: {
        opacity: 0.7
    }
})