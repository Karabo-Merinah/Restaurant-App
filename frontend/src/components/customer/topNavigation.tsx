import { View, Text, Pressable, StyleSheet } from "react-native"
import { ShoppingBasket } from "lucide-react-native"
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
    ]

    return (
        <View style={styles.container}>
            <View style={styles.content}>

                <Pressable onPress={() => router.replace("/home")}>
                    <Text style={styles.logo}>Terra & Thyme</Text>
                </Pressable>
                <View style={styles.navigation}>
                    {navigation.map(item => (
                        <Pressable key={item.name} onPress={() => router.replace(item.route)}>
                            <Text style={[styles.navText, pathname === item.route && styles.activeText]}>
                                {item.name}
                            </Text>
                        </Pressable>
                    ))}

                </View>
                <Pressable onPress={() => router.push("/cart")}>
                    <ShoppingBasket size={26} color={Colors.primary} />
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
        alignSelf: "center",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 48,
        paddingVertical: 24
    },
    logo: {
        fontFamily: Fonts.headingBold,
        fontSize: 28,
        color: Colors.primary
    },
    navigation: {
        flexDirection: "row",
        alignItems: "center",
        gap: 36
    },
    navText: {
        fontFamily: Fonts.regular,
        fontSize: 14,
        color: Colors.textSecondary
    },
    activeText: {
        fontFamily: Fonts.medium,
        color: Colors.primary
    }
})