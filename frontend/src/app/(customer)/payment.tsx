import { View, Text, ScrollView, StyleSheet, Platform, AppState } from "react-native"
import { useState, useEffect, useRef } from "react"
import { useLocalSearchParams, useRouter } from "expo-router"
import { useDispatch } from "react-redux"
import { CreditCard } from "lucide-react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"
import { Button } from "@/components/button"
import { LoadingState } from "@/components/loadingState"
import { EmptyState } from "@/components/emptyState"
import { Order } from "@/types/order"
import { getOrderById } from "@/services/orderService"
import { initializePayment, verifyPayment } from "@/services/paymentService"
import { clearCart } from "@/features/cartSlice"
import { getErrorMessage } from "@/utils/errorHandler"
import * as WebBrowser from "expo-web-browser"
import { RequireAuth } from "@/components/auth/requireAuth"
import { CheckoutStepper } from "@/components/customer/checkoutStepper"

function PaymentContent() {

    const router = useRouter()
    const dispatch = useDispatch()
    const { orderId, fromCheckout } = useLocalSearchParams()
    const [order, setOrder] = useState<Order | null>(null)
    const [loading, setLoading] = useState(false)
    const [fetching, setFetching] = useState(true)
    const [error, setError] = useState("")
    const paymentOpened = useRef(false)

    // get the order details
    const loadOrder = async () => {
        try {
            setFetching(true)
            setError("")
            setOrder(null)

            if (!orderId) {
                setError("Order not found.")
                return
            }

            const response = await getOrderById(Number(orderId))
            setOrder(response.order)
        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setFetching(false)
        }
    }

    useEffect(() => {
        loadOrder()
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
                router.replace({ pathname: "/orderSuccess", params: { orderId: Number(orderId) } })
            } else {
                setError("Payment has not been confirmed.")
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

    // initialize and open the payment page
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
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <View style={styles.content}>
                <View style={styles.header}>
                    <Text style={styles.heading}>Complete Payment</Text>
                </View>
                <CheckoutStepper currentStep={2} />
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
                {error !== "" && <Text style={styles.error}>{error}</Text>}
                <Button title="Pay Now " onPress={payment} loading={loading} disabled={loading || !order || order.payment_status === "paid"} />
                <Button title="Verify Payment" outlined onPress={verifyPaymentResults} disabled={loading || !order} />
                <Button title="View Orders" outlined onPress={() => router.replace("/orders")} />

                {fetching && <LoadingState message="Loading order details..." />}

                {!fetching && !order && (
                    <EmptyState icon={<CreditCard size={42} color={Colors.primary} />} title="Unable to Load Order" description={error || "Order details could not be found."} buttonTitle="Try Again" onPress={loadOrder} />
                )}

                {!fetching && order && (
                    <>
                        <View style={styles.summary}>
                            <View style={styles.row}>
                                <Text style={styles.description}>Order Number</Text>
                                <Text style={styles.value}>#{order.id}</Text>
                            </View>
                            <View style={styles.row}>
                                <Text style={styles.description}>Payment Status</Text>
                                <Text style={[styles.value, order.payment_status === "paid" && styles.paid]}>{order.payment_status}</Text>
                            </View>
                            <View style={styles.divider} />
                            <Text style={styles.description}>Total Amount</Text>
                            <Text style={styles.total}>R{Number(order.total_amount).toFixed(2)}</Text>
                        </View>

                        {error !== "" && <Text style={styles.error}>{error}</Text>}

                        <View style={styles.actions}>
                            <Button title="Pay Now" onPress={payment} loading={loading} disabled={loading || order.payment_status === "paid"} />
                            <Button title="Verify Payment" outlined onPress={verifyPaymentResults} disabled={loading} />
                            {order.payment_status !== "paid" && <Text style={styles.noticeText}>Already paid? Verify your payment to update the order.</Text>}
                        </View>
                    </>
                )}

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
        padding: 16,
        paddingVertical: 24,
        gap: 24
    },
    header: {
        paddingVertical: 12
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 34,
        color: Colors.primary
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary
    },
    summary: {
        backgroundColor: "#1D1D1D",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        padding: 20,
        gap: 16
    },
    row: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 8
    },
    value: {
        fontFamily: Fonts.medium,
        fontSize: 14,
        color: Colors.text,
        textTransform: "capitalize"
    },
    paid: {
        color: Colors.success
    },
    divider: {
        height: 1,
        backgroundColor: Colors.border
    },
    total: {
        fontFamily: Fonts.semiBold,
        fontSize: 36,
        color: Colors.primary
    },
    actions: {
        gap: 12
    },
    noticeText: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.textSecondary,
        textAlign: "center",
        lineHeight: 19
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
