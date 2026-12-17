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
                        {/* back button */}
                        <Pressable style={styles.backButton} accessibilityLabel="Go back" onPress={() => router.canGoBack() ? router.back() : router.replace("/")}>
                            <ArrowLeft size={26} color={Colors.primary} />
                        </Pressable>
                        <Logo />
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
        justifyContent: "center",
        paddingHorizontal: 24,
        paddingVertical: 24
    },
    compactScrollContent: {
        justifyContent: "flex-start",
        paddingVertical: 12
    },
    compactContent: {
        gap: 12
    },
    content: {
        width: "100%",
        maxWidth: 450,
        alignSelf: "center",
        gap: 24
    },
    backButton: {
        alignSelf: "flex-start",
        padding: 4
    }
})