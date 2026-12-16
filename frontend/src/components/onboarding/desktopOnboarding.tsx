import { View, Text, Image, StyleSheet, ScrollView, Pressable } from "react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"
import { Button } from "@/components/button"
import { useRouter } from "expo-router"

export const DesktopOnboarding = () => {
const router = useRouter()

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}showsVerticalScrollIndicator={false}>
            <View style={styles.header}>
                <Text style={styles.logo}>Terra & Thyme</Text>
                <View style={styles.navigation}>
                    <Pressable onPress={() => router.push("/login")}>
                        <Text style={styles.signIn}>Sign In</Text>
                    </Pressable>
                    <Button title="Create Account" outlined onPress={() => router.push("/register")}/>
                </View>
            </View>
            {/* main content */}
            <View style={styles.content}>
                {/* welcome section */}
                <View style={styles.details}>
                    <Text style={styles.subtitle}>CRAFTED WITH PASSION</Text>
                    <Text style={styles.heading}>
                        A Taste{"\n"}
                        Beyond the{"\n"}
                        <Text style={styles.headingAccent}>Ordinary.</Text>
                    </Text>
                    <Text style={styles.description}>
                        Thoughtfully crafted dishes, fresh ingredients and exceptional flavours.
                    </Text>
                    <View style={styles.buttonContainer}>
                        <Button title="Explore Menu" onPress={() => console.log("Explore Menu")} />
                    </View>
                    <View style={styles.featured}>
                        <View style={styles.foodImages}>
                            <Image source={require("../../../assets/images/salmon.jpg")} style={styles.foodImage} />
                            <Image source={require("../../../assets/images/pasta.jpg")} style={styles.foodImage} />
                            <Image source={require("../../../assets/images/salad.jpg")} style={styles.foodImage} />
                        </View>
                        <Text style={styles.featuredText}> Fresh ingredients. Exceptional flavours.</Text>
                    </View>
                </View>
                <View style={styles.imageContainer}>
                    <Image source={require("../../../assets/images/food-spread.jpg")} style={styles.heroImage} resizeMode="cover" />
                </View>
            </View>
            <View style={styles.footer}>
                <Text style={styles.footerText}>EXCEPTIONAL FOOD. DELIVERED TO YOU.</Text>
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
        maxWidth: 1600,
        alignSelf: "center"
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 48,
        paddingVertical: 24,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border
    },
    logo: {
        fontFamily: Fonts.headingBold,
        fontSize: 30,
        color: Colors.primary
    },
    navigation: {
        flexDirection: "row",
        alignItems: "center",
        gap: 30
    },
    signIn: {
        fontFamily: Fonts.medium,
        fontSize: 14,
        color: Colors.white
    },
    content: {
        flex: 1,
        flexDirection: "row",
        paddingHorizontal: 48,
        paddingVertical: 32,
        gap: 40,
        alignItems: "center"
    },
    details: {
        flex: 1,
        justifyContent: "center",
        gap: 22,
        paddingVertical: 30
    },
    subtitle: {
        fontFamily: Fonts.medium,
        fontSize: 11,
        letterSpacing: 3,
        color: Colors.primary
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 64,
        lineHeight: 76,
        color: Colors.primary
    },
    headingAccent: {
        fontFamily: Fonts.heading,
        fontStyle: "italic"
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 15,
        lineHeight: 27,
        color: Colors.textSecondary,
        maxWidth: 400
    },
    buttonContainer: {
        width: 220,
        marginTop: 8
    },
    featured: {
        gap: 14,
        marginTop: 20
    },
    foodImages: {
        flexDirection: "row",
        alignItems: "center",
        gap: 18
    },
    foodImage: {
        width: 82,
        height: 82,
        borderRadius: 41
    },
    featuredText: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.textSecondary
    },
    imageContainer: {
        flex: 1
    },
    heroImage: {
        width: "100%",
        height: 620,
        borderRadius: 4
    },
    footer: {
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        paddingVertical: 22,
        alignItems: "center"
    },
    footerText: {
        fontFamily: Fonts.medium,
        fontSize: 11,
        letterSpacing: 3,
        color: Colors.primary
    }
})