import { View, Text, ScrollView, Pressable, StyleSheet, useWindowDimensions, ActivityIndicator } from "react-native"
import { useState, useEffect, useCallback } from "react"
import { useSelector } from "react-redux"
import { useRouter, useFocusEffect } from "expo-router"
import { ArrowLeft, MapPin, CreditCard } from "lucide-react-native"
import { RootState } from "@/store/store"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"
import { Input } from "@/components/input"
import { AddressInput } from "@/components/customer/addressInput"
import { Button } from "@/components/button"
import { PaymentMethodCard } from "@/components/customer/paymentMethodCard"
import { PaymentMethod } from "@/types/paymentMethod"
import { CheckoutDetails, OrderTotal } from "@/types/order"
import { AddressLocation } from "@/types/address"
import { getRestaurant } from "@/services/restaurantService"
import { getCheckoutDetails, calculateOrderTotal, placeOrder } from "@/services/orderService"
import { getErrorMessage } from "@/utils/errorHandler"
import { getPaymentMethods } from "@/services/paymentMethodService"
import { RequireAuth } from "@/components/auth/requireAuth"
import { CheckoutStepper } from "@/components/customer/checkoutStepper"

function CheckoutContent() {

    const router = useRouter()
    const { width } = useWindowDimensions()
    const user = useSelector((state: RootState) => state.auth.user)
    const items = useSelector((state: RootState) => state.cart.items)

    const [restaurantId, setRestaurantId] = useState<number | null>(null)
    const [deliveryAddress, setDeliveryAddress] = useState<AddressLocation>({
        address: "",
        latitude: null,
        longitude: null
    })
    const [phoneNumber, setPhoneNumber] = useState("")
    const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([])
    const [selectedPayment, setSelectedPayment] = useState<number | null>(null)
    const [orderTotal, setOrderTotal] = useState<OrderTotal | null>(null)
    const [loading, setLoading] = useState(true)
    const [placingOrder, setPlacingOrder] = useState(false)
    const [error, setError] = useState("")

    const isDesktop = width >= 1000

    // prepare cart items for the backend
    const getOrderItems = () => {
        return items.map(item => ({
            menu_item_id: item.menu_item_id,
            quantity: item.quantity,
            sides: item.sides.map(side => side.id),
            extras: item.extras.map(extra => extra.id),
            special_instructions: item.special_instructions
        }))
    }

    // get checkout details and calculate the total
    const loadCheckout = async () => {
        try {
            setLoading(true)
            setError("")
            setOrderTotal(null)

            const restaurantResponse = await getRestaurant()
            const checkoutResponse = await getCheckoutDetails()

            const restaurant = restaurantResponse.restaurant
            const customer = checkoutResponse.user
            const methods: PaymentMethod[] = checkoutResponse.payment_methods

            setRestaurantId(restaurant.id)
            // populate the saved delivery address
            setDeliveryAddress({
                address: customer.address || "",
                latitude: customer.latitude ?? null,
                longitude: customer.longitude ?? null
            })
            setPhoneNumber(customer.phone_number || "")
            setPaymentMethods(methods)

            // select the default card or the first saved card
            const defaultMethod = methods.find(method => method.is_default)

            setSelectedPayment(defaultMethod?.id || methods[0]?.id || null)

            const checkoutData: CheckoutDetails = {
                restaurant_id: restaurant.id,
                items: getOrderItems()
            }

            const totalResponse = await calculateOrderTotal(checkoutData)
            setOrderTotal(totalResponse)
        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }
    // refresh payment methods when returning to checkout
    useFocusEffect(
        useCallback(() => {

            const refreshMethods = async () => {
                try {
                    const response = await getPaymentMethods()
                    const methods: PaymentMethod[] = response
                    setPaymentMethods(methods)

                    setSelectedPayment(previous => {
                        if (methods.some(method => method.id === previous)) {
                            return previous
                        }
                        const defaultMethod = methods.find(method => method.is_default)
                        return defaultMethod?.id || methods[0]?.id || null
                    })

                } catch (error) {
                    setError(getErrorMessage(error))
                }
            }

            if (user) {
                refreshMethods()
            }

        }, [user])
    )

    useEffect(() => {

        if (!user) {
            router.replace("/login")
            return
        }

        if (items.length === 0) {
            router.replace("/cart")
            return
        }

        loadCheckout()

    }, [user, items])

    // validate checkout details and place the order
    const placeOrderManagement = async () => {

        setError("")

        if (!deliveryAddress.address.trim() || !phoneNumber.trim()) {
            setError("Please enter your delivery address and contact number.")
            return
        }

        if (!selectedPayment) {
            setError("Please select a payment method.")
            return
        }

        if (!restaurantId || !orderTotal || items.length === 0 || placingOrder) return

        try {
            setPlacingOrder(true)

            const response = await placeOrder({
                restaurant_id: restaurantId,
                payment_method_id: selectedPayment,
                delivery_address: deliveryAddress.address.trim(),
                delivery_latitude: deliveryAddress.latitude,
                delivery_longitude: deliveryAddress.longitude,
                phone_number: phoneNumber.trim(),
                items: getOrderItems()
            })

            router.replace({ pathname: "/payment", params: { orderId: response.order.id, fromCheckout: "true" } })

        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setPlacingOrder(false)
        }
    }

    if (!user || items.length === 0) return null

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <View style={[styles.content, isDesktop && styles.desktopPage]}>

                {/* back button */}
                <Pressable style={styles.backButton} onPress={() => router.replace("/cart")} accessibilityRole="button">
                    <ArrowLeft size={20} color={Colors.primary} />
                    <Text style={styles.link}>Back to Cart</Text>
                </Pressable>

                {/* page heading */}
                <View style={styles.header}>
                    <Text style={[styles.heading, isDesktop && styles.desktopHeading]}>Checkout</Text>
                </View>

                <CheckoutStepper currentStep={1} />

                <View style={[styles.checkoutContent, isDesktop && styles.desktopContent]}>

                    <View style={styles.details}>

                        {/* delivery details */}
                        <View style={styles.section}>

                            <View style={styles.sectionHeader}>
                                <MapPin size={22} color={Colors.primary} />
                                <Text style={styles.sectionTitle}>Delivery Details</Text>
                            </View>

                            <AddressInput value={deliveryAddress.address} onChange={setDeliveryAddress} editable={!loading && !placingOrder} />

                            <Input label="Contact Number" placeholder="Enter contact number" value={phoneNumber} onChangeText={setPhoneNumber} keyboardType="phone-pad" maxLength={10} />

                        </View>

                        {/* payment methods */}
                        <View style={styles.section}>

                            <View style={styles.sectionHeader}>
                                <CreditCard size={22} color={Colors.primary} />
                                <Text style={styles.sectionTitle}>Payment Method</Text>
                            </View>

                            {!loading && paymentMethods.length === 0 && <Text style={styles.description}>Add a payment method to continue.</Text>}

                            {paymentMethods.map(method => (
                                <PaymentMethodCard key={method.id} method={method} selected={selectedPayment === method.id} onPress={() => setSelectedPayment(method.id)} />
                            ))}

                            <Button title={paymentMethods.length === 0 ? "Add Payment Method" : "Manage Payment Methods"} outlined disabled={loading || placingOrder} onPress={() => {
                                if (paymentMethods.length === 0) {
                                    router.push({ pathname: "/paymentMethods", params: { setup: "true", redirect: "checkout" } })
                                } else {
                                    router.push("/paymentMethods")
                                }
                            }} />

                        </View>

                    </View>

                    {/* order summary */}
                    <View style={[styles.summary, isDesktop && styles.desktopSummary]}>
                        <Text style={styles.sectionTitle}>Order Summary</Text>
                        {items.map(item => (
                            <View key={item.id} style={styles.summaryRow}>
                                <Text style={styles.quantity}>{item.quantity} ×</Text>
                                <Text style={styles.itemName}>{item.name}</Text>
                            </View>
                        ))}
                        <View style={styles.divider} />

                        {loading ? (
                            <View style={styles.loading}>
                                <ActivityIndicator size="small" color={Colors.primary} />
                                <Text style={styles.description}>Calculating order total...</Text>
                            </View>
                        ) : orderTotal ? (
                            <>
                                <View style={styles.summaryRow}>
                                    <Text style={styles.description}>Subtotal</Text>
                                    <Text style={styles.amount}>R{Number(orderTotal.subtotal).toFixed(2)}</Text>
                                </View>
                                <View style={styles.summaryRow}>
                                    <Text style={styles.description}>Delivery Fee</Text>
                                    <Text style={styles.amount}>R{Number(orderTotal.delivery_fee).toFixed(2)}</Text>
                                </View>
                                <View style={styles.divider} />
                                <View style={styles.summaryRow}>
                                    <Text style={styles.sectionTitle}>Total</Text>
                                    <Text style={styles.total}>R{Number(orderTotal.total_amount).toFixed(2)}</Text>
                                </View>
                            </>
                        ) : (
                            <Text style={styles.description}>Your order total could not be calculated.</Text>
                        )}

                        {error !== "" && <Text style={styles.error}>{error}</Text>}
                        {!loading && !orderTotal && <Button title="Try Again" outlined onPress={loadCheckout} disabled={placingOrder} />}
                        <Button title="Place Order" onPress={placeOrderManagement} loading={placingOrder} disabled={loading || placingOrder || !orderTotal || !selectedPayment} />
                        <Text style={styles.paymentNote}>You will complete payment on the next screen.</Text>

                    </View>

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
    content: {
        width: "100%",
        maxWidth: 1440,
        alignSelf: "center",
        padding: 16,
        gap: 24
    },
    desktopPage: {
        paddingHorizontal: 48,
        paddingVertical: 32
    },
    backButton: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: 8
    },
    link: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.primary
    },
    header: {
        gap: 8
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 34,
        color: Colors.primary
    },
    desktopHeading: {
        fontSize: 42
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary
    },
    checkoutContent: {
        gap: 24
    },
    desktopContent: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 32
    },
    details: {
        flex: 1,
        minWidth: 0,
        gap: 24
    },
    section: {
        backgroundColor: "#1D1D1D",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        padding: 18,
        gap: 18
    },
    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10
    },
    sectionTitle: {
        fontFamily: Fonts.headingBold,
        fontSize: 21,
        color: Colors.primary
    },
    summary: {
        backgroundColor: "#1D1D1D",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        padding: 18,
        gap: 18
    },
    desktopSummary: {
        width: 360,
        flexShrink: 0
    },
    summaryRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12
    },
    quantity: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.primary
    },
    itemName: {
        flex: 1,
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.text
    },
    amount: {
        fontFamily: Fonts.medium,
        fontSize: 14,
        color: Colors.text
    },
    total: {
        fontFamily: Fonts.semiBold,
        fontSize: 24,
        color: Colors.primary
    },
    divider: {
        height: 1,
        backgroundColor: Colors.border
    },
    loading: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingVertical: 8
    },
    paymentNote: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.textSecondary,
        textAlign: "center"
    },
    error: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.error
    }
})

export default function Checkout() {
    return (
        <RequireAuth>
            <CheckoutContent />
        </RequireAuth>
    )
}
