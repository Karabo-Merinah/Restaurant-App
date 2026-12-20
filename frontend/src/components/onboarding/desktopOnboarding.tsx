import { View, Text, Image, StyleSheet, ScrollView, Pressable, useWindowDimensions } from "react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"
import { Button } from "@/components/button"
import { useRouter } from "expo-router"

export const DesktopOnboarding = () => {

    const router = useRouter()
    const { width } = useWindowDimensions()

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={styles.header}>
                <Text style={styles.logo}>Terra & Thyme</Text>
                <View style={styles.navigation}>
                    <Pressable style={styles.signInButton} onPress={() => router.push("/login")} accessibilityRole="link">
                        <Text style={styles.signIn}>Sign In</Text>
                    </Pressable>
                    <Button title="Create Account" outlined onPress={() => router.push("/register")} />
                </View>
            </View>

            {/* welcome content */}
            <View style={styles.content}>
                <View style={styles.details}>
                    <Text style={[styles.heading, width >= 1300 && styles.largeHeading]}>A Taste Beyond the Ordinary.</Text>
                    <Text style={styles.description}>Thoughtfully crafted dishes, fresh ingredients and exceptional flavours.</Text>
                    <View style={styles.buttonContainer}>
                        <Button title="Explore Menu" onPress={() => router.push("/home")} />
                    </View>
                </View>

                {/* main food image */}
                <View style={styles.imageContainer}>
                    <Image source={require("../../../assets/images/food-spread.jpg")} style={styles.heroImage} resizeMode="cover" />
                </View>
            </View>
        </ScrollView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background
    },
    scrollContent: {
        flexGrow: 1,
        width: "100%",
        maxWidth: 1440,
        alignSelf: "center"
    },
    header: {
        minHeight: 80,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 40,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border
    },
    logo: {
        fontFamily: Fonts.headingBold,
        fontSize: 28,
        color: Colors.primary
    },
    navigation: {
        flexDirection: "row",
        alignItems: "center",
        gap: 24
    },
    signInButton: {
        minHeight: 48,
        justifyContent: "center",
        paddingHorizontal: 8
    },
    signIn: {
        fontFamily: Fonts.medium,
        fontSize: 14,
        color: Colors.text
    },
    content: {
        flex: 1,
        flexDirection: "row",
        paddingHorizontal: 40,
        paddingVertical: 40,
        gap: 48,
        alignItems: "center"
    },
    details: {
        flex: 1,
        justifyContent: "center",
        gap: 24
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 48,
        lineHeight: 60,
        color: Colors.primary
    },
    largeHeading: {
        fontSize: 64,
        lineHeight: 76
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 15,
        lineHeight: 27,
        color: Colors.textSecondary,
        maxWidth: 420
    },
    buttonContainer: {
        width: 220,
        marginTop: 8
    },
    imageContainer: {
        flex: 1.2,
        borderRadius: 8,
        overflow: "hidden"
    },
    heroImage: {
        width: "100%",
        height: 560
    }
})