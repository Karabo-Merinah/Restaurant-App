import { View, Text, Image, StyleSheet, ScrollView, Pressable, useWindowDimensions } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"
import { Button } from "@/components/button"
import { useRouter } from "expo-router"

export const MobileOnboarding = () => {

    const router = useRouter()
    const { width } = useWindowDimensions()

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
                <View style={styles.header}>
                    <Text style={styles.logo}>Terra & Thyme</Text>
                </View>

                {/* main food image */}
                <Image source={require("../../../assets/images/food-spread.jpg")} style={[styles.heroImage, width >= 600 && styles.tabletImage]} resizeMode="cover" />

                {/* welcome content */}
                <View style={styles.details}>
                    <Text style={styles.heading}>A Taste Beyond the Ordinary.</Text>
                    <Text style={styles.description}>Thoughtfully crafted dishes, fresh ingredients and exceptional flavours.</Text>

                    <View style={styles.buttons}>
                        <Button title="Explore Menu" onPress={() => router.push("/home")} />
                        <Button title="Sign In" outlined onPress={() => router.push("/login")} />
                    </View>

                    <View style={styles.registerContainer}>
                        <Text style={styles.registerText}>New here?</Text>
                        <Pressable style={styles.registerButton} onPress={() => router.push("/register")} accessibilityRole="link">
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
    content: {
        flexGrow: 1,
        width: "100%",
        maxWidth: 680,
        alignSelf: "center",
        paddingHorizontal: 24
    },
    header: {
        paddingVertical: 20
    },
    logo: {
        fontFamily: Fonts.headingBold,
        fontSize: 26,
        color: Colors.primary
    },
    heroImage: {
        width: "100%",
        height: 280,
        borderRadius: 8
    },
    tabletImage: {
        height: 380
    },
    details: {
        paddingVertical: 24,
        gap: 16
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 34,
        lineHeight: 44,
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
        gap: 6
    },
    registerButton: {
        minHeight: 44,
        justifyContent: "center"
    },
    registerText: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary
    },
    registerLink: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.primary
    }
})