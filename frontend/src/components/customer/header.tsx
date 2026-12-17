import { View, Text, StyleSheet, Pressable } from "react-native"
import { ShoppingBasket } from "lucide-react-native"
import { useRouter } from "expo-router"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

export const Header = () => {

    const router = useRouter()

    return (
        <View style={styles.container}>

            <Text style={styles.logo}>Terra & Thyme</Text>
            <Pressable onPress={() => router.push("/cart")}>
                <ShoppingBasket size={26} color={Colors.primary} />
            </Pressable>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 24,
        paddingVertical: 18,
        backgroundColor: Colors.background,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border
    },
    logo: {
        fontFamily: Fonts.headingBold,
        fontSize: 24,
        color: Colors.primary
    }
})