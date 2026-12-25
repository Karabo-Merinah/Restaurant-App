import { ReactNode } from "react"
import { View, ScrollView, StyleSheet, Pressable, KeyboardAvoidingView, Platform } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { ArrowLeft } from "lucide-react-native"
import { useRouter } from "expo-router"
import { Colors } from "@/constants/colors"
import { Logo } from "@/components/logo"

interface AuthLayoutProps {
    children: ReactNode
    compact?: boolean
}

export const AuthLayout = ({ children, compact = false }: AuthLayoutProps) => {

    const router = useRouter()

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
                <ScrollView contentContainerStyle={[styles.scrollContent, compact && styles.compactScrollContent]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                    <View style={[styles.content, compact && styles.compactContent]}>
                        <View style={styles.brand}>
                            <Pressable style={({ pressed }) => [styles.backButton, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Go back" hitSlop={4} onPress={() => router.canGoBack() ? router.back() : router.replace("/")}>
                                <ArrowLeft size={24} color={Colors.primary} />
                            </Pressable>
                            <Logo />
                        </View>
                        {children}
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: "flex-start",
        paddingHorizontal: 24,
        paddingTop: 12,
        paddingBottom: 24
    },
    compactScrollContent: {
        paddingTop: 8,
        paddingBottom: 16
    },
    content: {
        width: "100%",
        maxWidth: 450,
        alignSelf: "center",
        gap: 18
    },
    compactContent: {
        gap: 12
    },
    brand: {
        gap: 0
    },
    backButton: {
        width: 40,
        height: 40,
        alignSelf: "flex-start",
        justifyContent: "center",
        alignItems: "center"
    },
    pressed: {
        opacity: 0.7
    }
})