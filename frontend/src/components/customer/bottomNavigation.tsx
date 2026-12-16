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
    ]

    return (
        <View style={styles.container}>

            {navigation.map(item => {
                const Icon = item.icon
                const active = pathname === item.route

                return (
                    <Pressable key={item.name} style={styles.navItem} onPress={() => router.replace(item.route)}>
                        <Icon size={23} color={active ? Colors.primary : Colors.textSecondary} />
                        <Text style={[styles.navText, active && styles.activeText]}>
                            {item.name}
                        </Text>
                    </Pressable>
                )
            })}

        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        justifyContent: "space-around",
        alignItems: "center",
        backgroundColor: Colors.background,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        paddingVertical: 14
    },
    navItem: {
        flex: 1,
        alignItems: "center",
        gap: 6
    },
    navText: {
        fontFamily: Fonts.regular,
        fontSize: 11,
        color: Colors.textSecondary
    },
    activeText: {
        fontFamily: Fonts.medium,
        color: Colors.primary
    }
})