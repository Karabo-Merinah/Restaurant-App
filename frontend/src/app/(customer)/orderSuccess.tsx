import { View, Text, ScrollView, StyleSheet } from "react-native"
import { useLocalSearchParams, useRouter } from "expo-router"
import { CircleCheck } from "lucide-react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"
import { Button } from "@/components/button"
import { RequireAuth } from "@/components/auth/requireAuth"
import { CheckoutStepper } from "@/components/customer/checkoutStepper"

function OrderSuccessContent() {

    const router = useRouter()
    const { orderId } = useLocalSearchParams()

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={styles.content}>
                <CheckoutStepper currentStep={3} />
                <CircleCheck size={85} color={Colors.primary} strokeWidth={1.5} />
                <Text style={styles.heading}>Order Successful!</Text>
                <Text style={styles.description}>Thank you for ordering with Terra & Thyme. You can track your order from My Orders.</Text>
                {orderId && (
                    <View style={styles.orderNumber}>
                        <Text style={styles.description}>Order Number</Text>
                        <Text style={styles.number}>#{orderId}</Text>
                    </View>
                )}
                <View style={styles.buttons}>
                    <Button title="View My Orders" onPress={() => router.replace("/orders")} />
                    <Button title="Continue Shopping" outlined onPress={() => router.replace("/menu")} />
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
        justifyContent: "center",
        alignItems: "center",
        padding: 24
    },
    content: {
        width: "100%",
        maxWidth: 450,
        alignItems: "center",
        gap: 20
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 32,
        color: Colors.primary,
        textAlign: "center"
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary,
        textAlign: "center",
        lineHeight: 22
    },
    orderNumber: {
        width: "100%",
        backgroundColor: "#1D1D1D",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        padding: 20,
        alignItems: "center",
        gap: 6
    },
    number: {
        fontFamily: Fonts.semiBold,
        fontSize: 26,
        color: Colors.primary
    },
    buttons: {
        width: "100%",
        gap: 12
    }
})

export default function OrderSuccess() {
    return (
        <RequireAuth>
            <OrderSuccessContent />
        </RequireAuth>
    )
}
