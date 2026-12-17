import { View, Text, ScrollView, StyleSheet, Pressable, useWindowDimensions } from "react-native"
import { useState, useCallback } from "react"
import { useRouter, useLocalSearchParams, useFocusEffect } from "expo-router"
import { ArrowLeft, MapPin, RefreshCw, ReceiptText } from "lucide-react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"
import { Button } from "@/components/button"
import { EmptyState } from "@/components/emptyState"
import { LoadingState } from "@/components/loadingState"
import { OrderStatus } from "@/components/customer/orderStatus"
import { OrderProgress } from "@/components/customer/orderProgress"
import { Order, OrderItem } from "@/types/order"
import { getOrderById } from "@/services/orderService"
import { getErrorMessage } from "@/utils/errorHandler"
import { RequireAuth } from "@/components/auth/requireAuth"

function OrderDetailsContent() {

    const router = useRouter()
    const { id } = useLocalSearchParams()
    const { width } = useWindowDimensions()

    const [order, setOrder] = useState<Order | null>(null)
    const [items, setItems] = useState<OrderItem[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    const isDesktop = width >= 1000

    // get order details
    const loadOrder = async () => {
        try {
            setLoading(true)
            setError("")

            if (!id) {
                setOrder(null)
                setItems([])
                setError("Order not found.")
                return
            }

            const response = await getOrderById(Number(id))

            setOrder(response.order)
            setItems(response.items)

        } catch (error) {
            setOrder(null)
            setItems([])
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    useFocusEffect(
        useCallback(() => {
            loadOrder()
        }, [id])
    )

    // loading state
    if (loading) {
        return (
            <View style={styles.center}>
                <LoadingState message="Loading order details..." />
            </View>
        )
    }

    // error or missing order
    if (error || !order) {
        return (
            <View style={styles.center}>
                <EmptyState icon={<ReceiptText size={42} color={Colors.primary} />} title="Unable to Load Order"
                    description={error || "The selected order could not be found."}
                    buttonTitle="Back to Orders" onPress={() => router.replace("/orders")} />

                <Button title="Try Again" outlined onPress={loadOrder} />
            </View>
        )
    }

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <View style={styles.content}>

                <View style={styles.row}>
                    <Pressable style={styles.backButton} onPress={() => router.replace("/orders")}>
                        <ArrowLeft size={20} color={Colors.primary} />
                        <Text style={styles.link}>Back to Orders</Text>
                    </Pressable>

                    <Pressable onPress={loadOrder} accessibilityLabel="Refresh order details">
                        <RefreshCw size={21} color={Colors.primary} />
                    </Pressable>
                </View>

                {/* order heading */}
                <View style={styles.header}>
                    <Text style={styles.heading}>Order #{order.id}</Text>
                    <Text style={styles.description}>Placed on {new Date(order.created_at).toLocaleDateString("en-ZA")}</Text>
                </View>

                <View style={[styles.orderContent, isDesktop && styles.desktopContent]}>

                    <View style={styles.details}>

                        {/* order progress */}
                        <View style={styles.section}>
                            <View style={styles.row}>
                                <Text style={styles.sectionTitle}>Order Progress</Text>
                                <OrderStatus status={order.status} paymentStatus={order.payment_status} />
                            </View>

                            <OrderProgress status={order.status} />
                        </View>

                        {/* delivery details */}
                        <View style={styles.section}>
                            <View style={styles.backButton}>
                                <MapPin size={22} color={Colors.primary} />
                                <Text style={styles.sectionTitle}>Delivery Details</Text>
                            </View>

                            <Text style={styles.label}>Delivery Address</Text>
                            <Text style={styles.description}>{order.delivery_address}</Text>

                            <Text style={styles.label}>Contact Number</Text>
                            <Text style={styles.description}>{order.phone_number}</Text>
                        </View>

                        {/* ordered items */}
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Ordered Items</Text>

                            {items.length === 0 ? (
                                <EmptyState icon={<ReceiptText size={42} color={Colors.primary} />} title="No Order Items"
                                    description="There are no items available for this order." />
                            ) : (
                                items.map(item => (
                                    <View key={item.id} style={styles.orderItem}>
                                        <View style={styles.row}>
                                            <Text style={styles.itemName}>{item.quantity} × {item.item_name}</Text>
                                            <Text style={styles.amount}>R{Number(item.total_price).toFixed(2)}</Text>
                                        </View>

                                        {(item.sides || []).length > 0 && (
                                            <Text style={styles.description}>Sides: {item.sides.map(side => side.side_name).join(", ")}</Text>
                                        )}

                                        {(item.extras || []).length > 0 && (
                                            <Text style={styles.description}>Extras: {item.extras.map(extra => extra.extra_name).join(", ")}</Text>
                                        )}

                                        {!!item.special_instructions && (
                                            <Text style={styles.description}>Note: {item.special_instructions}</Text>
                                        )}
                                    </View>
                                ))
                            )}
                        </View>

                    </View>

                    {/* payment summary */}
                    <View style={[styles.section, isDesktop && styles.desktopSummary]}>
                        <Text style={styles.sectionTitle}>Payment Summary</Text>

                        <View style={styles.row}>
                            <Text style={styles.description}>Payment Status</Text>
                            <OrderStatus status={order.payment_status} />
                        </View>

                        <View style={styles.row}>
                            <Text style={styles.description}>Subtotal</Text>
                            <Text style={styles.amount}>R{Number(order.subtotal).toFixed(2)}</Text>
                        </View>

                        <View style={styles.row}>
                            <Text style={styles.description}>Delivery Fee</Text>
                            <Text style={styles.amount}>R{Number(order.delivery_fee).toFixed(2)}</Text>
                        </View>

                        <View style={styles.divider} />

                        <View style={styles.row}>
                            <Text style={styles.sectionTitle}>Total</Text>
                            <Text style={styles.total}>R{Number(order.total_amount).toFixed(2)}</Text>
                        </View>

                        {order.payment_status === "pending" && order.status === "pending" && (
                            <Button title="Complete  Payment" onPress={() => router.push({ pathname: "/payment", params: { orderId: order.id } })} />
                        )}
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
        padding: 24,
        gap: 24
    },
    header: {
        gap: 8
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 36,
        color: Colors.primary
    },
    backButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10
    },
    link: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.primary
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary
    },
    orderContent: {
        gap: 24
    },
    desktopContent: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 32
    },
    details: {
        flex: 1,
        gap: 24
    },
    section: {
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        padding: 20,
        gap: 18
    },
    sectionTitle: {
        fontFamily: Fonts.headingBold,
        fontSize: 21,
        color: Colors.primary
    },
    desktopSummary: {
        width: 360
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12
    },
    label: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.text
    },
    orderItem: {
        gap: 8,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
        paddingBottom: 16
    },
    itemName: {
        flex: 1,
        fontFamily: Fonts.medium,
        fontSize: 14,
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
    center: {
        flex: 1,
        backgroundColor: Colors.background,
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
        gap: 20
    }
})

export default function OrderDetails() {
    return (
        <RequireAuth>
            <OrderDetailsContent />
        </RequireAuth>
    )
}