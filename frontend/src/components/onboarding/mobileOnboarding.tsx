import { View, Text, Image, StyleSheet, ScrollView, Pressable } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"
import { Button } from "@/components/button"
import { useRouter } from "expo-router"

export const MobileOnboarding = () => {
const router = useRouter()

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <Text style={styles.logo}>Terra & Thyme</Text>
                </View>
                <Image source={require("../../../assets/images/food-spread.jpg")}style={styles.heroImage}resizeMode="cover"/>
                <View style={styles.foodImages}>
                    <Image source={require("../../../assets/images/salmon.jpg")} style={styles.foodImage} />
                    <Image source={require("../../../assets/images/pasta.jpg")} style={styles.foodImage} />
                    <Image source={require("../../../assets/images/salad.jpg")} style={styles.foodImage} />
                </View>
                <View style={styles.details}>
                    <Text style={styles.heading}> A Taste Beyond the Ordinary.</Text>
                    <Text style={styles.description}>
                        Thoughtfully crafted dishes, fresh ingredients and exceptional flavours.
                    </Text>
                    <View style={styles.buttons}>
                        <Button title="Explore Menu" onPress={() => console.log("Explore Menu")} />
                        <Button title="Sign In" outlined  onPress={() => router.push("/login")} />
                    </View>
                    <View style={styles.registerContainer}>
                        <Text style={styles.registerText}>New here?</Text>
                        <Pressable onPress={() => router.push("/register")}>
                            <Text style={styles.registerLink}>Create an account</Text>
                        </Pressable>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background
    },
    header: {
        paddingHorizontal: 24,
        paddingVertical: 18
    },
    logo: {
        fontFamily: Fonts.headingBold,
        fontSize: 26,
        color: Colors.primary
    },
    heroImage: {
        width: "100%",
        height: 270
    },
    foodImages: {
        flexDirection: "row",
        justifyContent: "space-evenly",
        alignItems: "center",
        marginTop: -38,
        paddingHorizontal: 20
    },
    foodImage: {
        width: 90,
        height: 90,
        borderRadius: 45,
        borderWidth: 3,
        borderColor: Colors.background
    },
    details: {
        padding: 24,
        gap: 16
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 34,
        lineHeight: 42,
        color: Colors.primary
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 14,
        lineHeight: 24,
        color: Colors.textSecondary
    },
    buttons: {
        gap: 12,
        marginTop: 12
    },
    registerContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: 6,
        marginTop: 8
    },
    registerText: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.textSecondary
    },
    registerLink: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.primary
    }
})