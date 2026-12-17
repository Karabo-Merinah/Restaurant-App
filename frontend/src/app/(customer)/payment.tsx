import { View, Text, ScrollView, StyleSheet, Platform, AppState } from "react-native"
import { useState, useEffect, useRef } from "react"
import { useLocalSearchParams, useRouter } from "expo-router"
import { useDispatch } from "react-redux"
import { CreditCard, ShieldCheck } from "lucide-react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"
import { Button } from "@/components/button"
import { Order } from "@/types/order"
import { getOrderById } from "@/services/orderService"
import { initializePayment, verifyPayment } from "@/services/paymentService"
import { clearCart } from "@/features/cartSlice"
import { getErrorMessage } from "@/utils/errorHandler"
import * as WebBrowser from "expo-web-browser"
import { RequireAuth } from "@/components/auth/requireAuth"


function PaymentContent() {

    const router = useRouter()
    const dispatch = useDispatch()
    const { orderId, fromCheckout } = useLocalSearchParams()
    const [order, setOrder] = useState<Order | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const paymentOpened = useRef(false)

    // get the order details
    const loadOrder = async () => {
        try {
            setError("")
            const response = await getOrderById(Number(orderId))
            setOrder(response.order)
        } catch (error) {
            setError(getErrorMessage(error))
        }
    }

    useEffect(() => {
        if (orderId) {
            loadOrder()
        }
    }, [orderId])

    // verify the result of a payment
    const verifyPaymentResults = async () => {
        try {
            setLoading(true)
            setError("")
            await verifyPayment(Number(orderId))
            const response = await getOrderById(Number(orderId))
            setOrder(response.order)
            if (response.order.payment_status === "paid") {
                if (fromCheckout === "true") {
                    dispatch(clearCart())
                }
                router.replace({
                    pathname: "/orderSuccess", params: { orderId: Number(orderId) }
                })
            } else {
                setError("Test payment has not been confirmed.")
            }

        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    // verify payment when the customer returns to the application
    useEffect(() => {
        const checkPayment = () => {
            if (paymentOpened.current) {
                paymentOpened.current = false
                verifyPaymentResults()
            }
        }

        if (Platform.OS === "web") {
            window.addEventListener("focus", checkPayment)
            return () => window.removeEventListener("focus", checkPayment)
        }
        const subscription = AppState.addEventListener("change", state => {
            if (state === "active") {
                checkPayment()
            }
        })
        return () => subscription.remove()

    }, [orderId, fromCheckout])

    // initialize and open the test payment page
    const payment = async () => {

        if (!order || loading) return

        try {
            setLoading(true)
            setError("")
            const response = await initializePayment(order.id)
            if (!response.authorization_url) {
                setError("Unable to initialize payment.")
                return
            }
            paymentOpened.current = true
            await WebBrowser.openBrowserAsync(response.authorization_url)
            if (Platform.OS === "ios" && paymentOpened.current) {
                paymentOpened.current = false
                await verifyPaymentResults()
            }
        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    return (
        <ScrollView style={styles.container}>
            <View style={styles.content}>
                <View style={styles.header}>
                    <CreditCard size={44} color={Colors.primary} />
                    <Text style={styles.heading}>Complete Payment</Text>
                    <Text style={styles.description}>Restaurant application payment. </Text>
                </View>
                {order && (
                    <View style={styles.summary}>
                        <View style={styles.row}>
                            <Text style={styles.description}>Order Number</Text>
                            <Text style={styles.value}>#{order.id}</Text>
                        </View>
                        <View style={styles.row}>
                            <Text style={styles.description}>Payment Status</Text>
                            <Text style={styles.value}>{order.payment_status}</Text>
                        </View>
                        <View style={styles.divider} />
                        <Text style={styles.description}>Total Amount</Text>
                        <Text style={styles.total}> R{Number(order.total_amount).toFixed(2)} </Text>
                    </View>
                )}

                <View style={styles.notice}>
                    <ShieldCheck size={24} color={Colors.primary} />
                    <Text style={styles.noticeText}>Test environment only. No real card details or money should be used.</Text>
                </View>
                {error && <Text style={styles.error}>{error}</Text>}
                <Button title="Pay Now (Test Mode)" onPress={payment} loading={loading} disabled={loading || !order || order.payment_status === "paid"} />
                <Button title="Verify Payment" outlined onPress={verifyPaymentResults} disabled={loading || !order} />
                <Button title="View Orders" outlined onPress={() => router.replace("/orders")} />

            </View>
        </ScrollView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background
    },
    content: {
        width: "100%",
        maxWidth: 550,
        alignSelf: "center",
        padding: 24,
        gap: 24
    },
    header: {
        alignItems: "center",
        gap: 14,
        paddingVertical: 20
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 34,
        color: Colors.primary,
        textAlign: "center"
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary
    },
    summary: {
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        padding: 24,
        gap: 18
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },
    value: {
        fontFamily: Fonts.medium,
        fontSize: 14,
        color: Colors.text,
        textTransform: "capitalize"
    },
    divider: {
        height: 1,
        backgroundColor: Colors.border
    },
    total: {
        fontFamily: Fonts.headingBold,
        fontSize: 40,
        color: Colors.primary
    },
    notice: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12
    },
    noticeText: {
        flex: 1,
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.textSecondary
    },
    error: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.error
    }
})

export default function Payment() {
    return (
        <RequireAuth>
            <PaymentContent />
        </RequireAuth>
    )
}