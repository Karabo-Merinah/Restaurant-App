import { View, Text, StyleSheet } from "react-native"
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
        <View style={styles.container}>
            <View style={styles.content}>
                <CheckoutStepper currentStep={3} />
                <CircleCheck size={85} color={Colors.primary} strokeWidth={1.5} />
                <Text style={styles.heading}>Order Successful!</Text>
                <Text style={styles.description}>Your payment has been confirmed. Thank you for ordering with Terra & Thyme!</Text>
                <View style={styles.orderNumber}>
                    <Text style={styles.description}>Order Number</Text>
                    <Text style={styles.number}>#{orderId}</Text>
                </View>
                <View style={styles.buttons}>
                    <Button title="View My Orders" onPress={() => router.replace("/orders")} />
                    <Button title="Continue Shopping" outlined onPress={() => router.replace("/menu")} />
                </View>

            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
        justifyContent: "center",
        alignItems: "center",
        padding: 24
    },
    content: {
        width: "100%",
        maxWidth: 450,
        alignItems: "center",
        gap: 24
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 36,
        color: Colors.primary,
        textAlign: "center"
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 14,
        color: Colors.textSecondary,
        textAlign: "center"
    },
    orderNumber: {
        width: "100%",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        padding: 24,
        alignItems: "center",
        gap: 10
    },
    number: {
        fontFamily: Fonts.headingBold,
        fontSize: 30,
        color: Colors.primary
    },
    buttons: {
        width: "100%",
        gap: 14
    }
})

export default function OrderSuccess() {
    return (
        <RequireAuth>
            <OrderSuccessContent />
        </RequireAuth>
    )
}