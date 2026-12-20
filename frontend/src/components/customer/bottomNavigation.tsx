import { View, Text, Pressable, StyleSheet } from "react-native"
import { House, Utensils, ReceiptText, UserRound } from "lucide-react-native"
import { useRouter, usePathname } from "expo-router"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

export const BottomNavigation = () => {

    const router = useRouter()
    const pathname = usePathname()

    const navigation = [
        { name: "Home", route: "/home", icon: House },
        { name: "Menu", route: "/menu", icon: Utensils },
        { name: "Orders", route: "/orders", icon: ReceiptText },
        { name: "Profile", route: "/profile", icon: UserRound }
    ] as const

    return (
        <View style={styles.container}>
            {navigation.map(item => {
                const Icon = item.icon
                const active = pathname === item.route

                return (
                    <Pressable key={item.name} style={({ pressed }) => [styles.navItem, pressed && styles.pressed]} onPress={() => router.replace(item.route)} accessibilityRole="tab" accessibilityState={{ selected: active }}>
                        <View style={[styles.indicator, active && styles.activeIndicator]} />
                        <Icon size={23} strokeWidth={active ? 2 : 1.7} color={active ? Colors.primary : Colors.textSecondary} />
                        <Text style={[styles.navText, active && styles.activeText]}>{item.name}</Text>
                    </Pressable>
                )
            })}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: Colors.surface,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        paddingHorizontal: 8,
        paddingVertical: 8
    },
    navItem: {
        flex: 1,
        minHeight: 52,
        alignItems: "center",
        justifyContent: "center",
        gap: 5
    },
    indicator: {
        width: 20,
        height: 3,
        borderRadius: 2,
        backgroundColor: "transparent"
    },
    activeIndicator: {
        backgroundColor: Colors.primary
    },
    navText: {
        fontFamily: Fonts.regular,
        fontSize: 11,
        color: Colors.textSecondary
    },
    activeText: {
        fontFamily: Fonts.medium,
        color: Colors.primary
    },
    pressed: {
        opacity: 0.7
    }
})