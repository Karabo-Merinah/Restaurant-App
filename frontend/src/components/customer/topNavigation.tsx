import { View, Text, Pressable, StyleSheet } from "react-native"
import { ShoppingCart } from "lucide-react-native"
import { useRouter, usePathname } from "expo-router"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

export const TopNavigation = () => {

    const router = useRouter()
    const pathname = usePathname()

   const navigation = [
    { name: "Home", route: "/home" },
    { name: "Menu", route: "/menu" },
    { name: "Orders", route: "/orders" },
    { name: "Profile", route: "/profile" }
] as const

    return (
        <View style={styles.container}>
            <View style={styles.content}>

                <View style={styles.brand}>
                    <Pressable onPress={() => router.replace("/home")} accessibilityRole="link">
                        <Text style={styles.logo}>Terra & Thyme</Text>
                    </Pressable>
                </View>

                <View style={styles.navigation}>
                    {navigation.map(item => {
                        const active = pathname === item.route
                        return (
                            <Pressable key={item.name} style={({ pressed }) => [styles.navItem, active && styles.activeItem, pressed && styles.pressed]} onPress={() => router.replace(item.route)} accessibilityRole="link" accessibilityState={{ selected: active }}>
                                <Text style={[styles.navText, active && styles.activeText]}>{item.name}</Text>
                            </Pressable>
                        )
                    })}
                </View>

                <View style={styles.actions}>
                    <Pressable style={({ pressed }) => [styles.cartButton, pressed && styles.pressed]} onPress={() => router.push("/cart")} accessibilityRole="button" accessibilityLabel="View cart">
                        <ShoppingCart size={25} color={Colors.primary} />
                    </Pressable>
                </View>
                <Pressable onPress={() => router.push("/cart")}>
                    <ShoppingCart size={26} color={Colors.primary} />
                </Pressable>

            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.background,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border
    },
    content: {
        width: "100%",
        maxWidth: 1440,
        minHeight: 78,
        alignSelf: "center",
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 40
    },
    brand: {
        flex: 1
    },
    logo: {
        fontFamily: Fonts.headingBold,
        fontSize: 26,
        color: Colors.primary
    },
    navigation: {
        flexDirection: "row",
        alignItems: "center",
        gap: 24
    },
    navItem: {
        minHeight: 50,
        paddingHorizontal: 8,
        justifyContent: "center",
        borderBottomWidth: 2,
        borderBottomColor: "transparent"
    },
    activeItem: {
        borderBottomColor: Colors.primary
    },
    navText: {
        fontFamily: Fonts.regular,
        fontSize: 14,
        color: Colors.textSecondary
    },
    activeText: {
        fontFamily: Fonts.medium,
        color: Colors.primary
    },
    actions: {
        flex: 1,
        alignItems: "flex-end"
    },
    cartButton: {
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center"
    },
    pressed: {
        opacity: 0.7
    }
})