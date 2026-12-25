import { View, Text, StyleSheet, Pressable } from "react-native"
import { ShoppingCart } from "lucide-react-native"
import { useRouter } from "expo-router"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

export const Header = () => {

    const router = useRouter()

    return (
        <View style={styles.container}>
            <Pressable onPress={() => router.replace("/home")} accessibilityRole="link">
                <Text style={styles.logo}>Terra & Thyme</Text>
            </Pressable>
            <Pressable style={({ pressed }) => [styles.cartButton, pressed && styles.pressed]} onPress={() => router.push("/cart")} accessibilityRole="button" accessibilityLabel="View cart">
                <ShoppingCart size={25} color={Colors.primary} />
            </Pressable>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        minHeight: 68,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 24,
        paddingVertical: 8,
        backgroundColor: Colors.background,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border
    },
    logo: {
        fontFamily: Fonts.headingBold,
        fontSize: 24,
        color: Colors.primary
    },
    cartButton: {
        width: 44,
        height: 44,
        justifyContent: "center",
        alignItems: "center"
    },
    pressed: {
        opacity: 0.7
    }
})