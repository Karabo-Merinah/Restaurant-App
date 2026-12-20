import { View, Text, Pressable, StyleSheet, useWindowDimensions } from "react-native"
import { useState, useCallback } from "react"
import { useRouter, useLocalSearchParams, useFocusEffect } from "expo-router"
import { ArrowLeft, RefreshCw, ReceiptText } from "lucide-react-native"
import { AdminPage } from "@/components/admin/adminPage"
import { ConfirmDialog } from "@/components/admin/confirmDialog"
import { OrderStatus } from "@/components/customer/orderStatus"
import { OrderProgress } from "@/components/customer/orderProgress"
import { EmptyState } from "@/components/emptyState"
import { LoadingState } from "@/components/loadingState"
import { Button } from "@/components/button"
import { Order, OrderItem } from "@/types/order"
import { getOrderById, updateOrderStatus } from "@/services/orderService"
import { getNextOrderStatus, getOrderAction } from "@/utils/orderUtils"
import { getErrorMessage } from "@/utils/errorHandler"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

export default function ManageOrderDetails() {

    const router = useRouter()
    const { id } = useLocalSearchParams()
    const { width } = useWindowDimensions()

    const [order, setOrder] = useState<Order | null>(null)
    const [items, setItems] = useState<OrderItem[]>([])
    const [selectedStatus, setSelectedStatus] = useState<string | null>(null)

    const [loading, setLoading] = useState(false)
    const [fetching, setFetching] = useState(true)
    const [error, setError] = useState("")
    const [fetchError, setFetchError] = useState("")
    const [message, setMessage] = useState("")

    const isDesktop = width >= 1200

    // get the selected order
    const loadOrder = async () => {
        try {
            setFetching(true)
            setFetchError("")
            setError("")

            if (!id) {
                setOrder(null)
                setItems([])
                setFetchError("Order not found.")
                return
            }

            const response = await getOrderById(Number(id))

            setOrder(response.order)
            setItems(response.items)

        } catch (error) {
            setOrder(null)
            setItems([])
            setFetchError(getErrorMessage(error))
        } finally {
            setFetching(false)
        }
    }

    useFocusEffect(
        useCallback(() => {
            loadOrder()
        }, [id])
    )

    // update the order status
    const updateStatus = async () => {

        if (!order || !selectedStatus || loading || fetching || fetchError) return

        try {
            setLoading(true)
            setError("")
            setMessage("")

            await updateOrderStatus(order.id, selectedStatus)

            setSelectedStatus(null)
            setMessage("Order status updated successfully.")

            await loadOrder()

        } catch (error) {
            setError(getErrorMessage(error))
            setSelectedStatus(null)
        } finally {
            setLoading(false)
        }
    }

    const nextStatus = order ? getNextOrderStatus(order.status) : null

    const canUpdate = order?.payment_status === "paid" && nextStatus !== null

    const canCancel = order?.status === "pending" && order.payment_status === "pending" && order.payment_reference === null

    return (
        <AdminPage title="Order Details" description="View order information and manage its progress.">

            <View style={styles.row}>
                <Pressable style={styles.backButton} onPress={() => router.replace("/manageOrders")} disabled={loading} accessibilityRole="button">
                    <ArrowLeft size={20} color={Colors.primary} />
                    <Text style={styles.link}>Back to Orders</Text>
                </Pressable>

                <Pressable style={[styles.refreshButton, (loading || fetching) && styles.disabled]} onPress={loadOrder} disabled={loading || fetching} accessibilityRole="button" accessibilityLabel="Refresh order">
                    <RefreshCw size={22} color={Colors.primary} />
                </Pressable>
            </View>

            {/* loading state */}
            {fetching && <LoadingState message="Loading order details..." />}

            {/* error state */}
            {!fetching && fetchError !== "" && (
                <EmptyState icon={<ReceiptText size={42} color={Colors.primary} />} title="Unable to Load Order" description={fetchError} buttonTitle="Try Again" onPress={loadOrder} />
            )}

            {/* missing order */}
            {!fetching && !fetchError && !order && (
                <EmptyState icon={<ReceiptText size={42} color={Colors.primary} />} title="Order Not Found" description="The selected order could not be found." buttonTitle="Back to Orders" onPress={() => router.replace("/manageOrders")} />
            )}

            {!fetching && !fetchError && order && (
                <>
                    {error !== "" && <Text style={styles.error}>{error}</Text>}

                    {message !== "" && <Text style={styles.success}>{message}</Text>}

                    {/* order heading */}
                    <View style={styles.header}>
                        <Text style={styles.heading}>Order #{order.id}</Text>
                        <Text style={styles.description}>{new Date(order.created_at).toLocaleString("en-ZA", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</Text>
                    </View>

                    <View style={[styles.layout, isDesktop && styles.desktopLayout]}>

                        <View style={styles.main}>

                            {/* order progress */}
                            <View style={styles.section}>
                                <View style={styles.row}>
                                    <Text style={styles.sectionTitle}>Order Progress</Text>
                                    <OrderStatus status={order.status} paymentStatus={order.payment_status} />
                                </View>

                                <OrderProgress status={order.status} />
                            </View>

                            {/* order management */}
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Manage Order</Text>

                                {canUpdate && (
                                    <Button title={getOrderAction(order.status)} onPress={() => setSelectedStatus(nextStatus)} disabled={loading} />
                                )}

                                {canCancel && (
                                    <Button title="Cancel Order" outlined onPress={() => setSelectedStatus("cancelled")} disabled={loading} />
                                )}

                                {order.payment_status !== "paid" && order.status === "pending" && (
                                    <Text style={styles.description}>Payment must be verified before confirming this order.</Text>
                                )}

                                {order.status === "delivered" && (
                                    <Text style={styles.success}>This order has been delivered successfully.</Text>
                                )}

                                {order.status === "cancelled" && (
                                    <Text style={styles.error}>This order has been cancelled.</Text>
                                )}
                            </View>

                            {/* delivery information */}
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Delivery Information</Text>

                                <View style={styles.field}>
                                    <Text style={styles.label}>Delivery Address</Text>
                                    <Text style={styles.fieldValue}>{order.delivery_address}</Text>
                                </View>
                                <View style={styles.field}>
                                    <Text style={styles.label}>Contact Number</Text>
                                    <Text style={styles.fieldValue}>{order.phone_number}</Text>
                                </View>
                            </View>

                            {/* ordered meals */}
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Ordered Items</Text>

                                {items.length === 0 && (
                                    <EmptyState icon={<ReceiptText size={42} color={Colors.primary} />} title="No Order Items" description="There are no items associated with this order." />
                                )}

                                {items.map((item, index) => (
                                    <View key={item.id} style={[styles.item, index < items.length - 1 && styles.itemDivider]}>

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
                                            <Text style={styles.description}>Special Instructions: {item.special_instructions}</Text>
                                        )}

                                    </View>
                                ))}
                            </View>

                        </View>

                        <View style={[styles.summary, isDesktop && styles.desktopSummary]}>

                            {/* payment information */}
                            <View style={styles.section}>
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
                            </View>

                        </View>

                    </View>
                </>
            )}

            <ConfirmDialog visible={selectedStatus !== null} title={selectedStatus === "cancelled" ? "Cancel Order" : "Update Order Status"} message={selectedStatus === "cancelled" ? "Are you sure you want to cancel this order?" : `Are you sure you want to change this order status to ${selectedStatus?.replaceAll("_", " ") || ""}?`} onConfirm={updateStatus} onCancel={() => setSelectedStatus(null)} loading={loading} confirmTitle={selectedStatus === "cancelled" ? "Cancel Order" : "Update Status"} />

        </AdminPage>
    )
}

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12
    },
    backButton: {
        flexDirection: "row",
        alignItems: "center",
        minHeight: 44,
        gap: 10
    },
    refreshButton: {
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#1D1D1D",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6
    },
    disabled: {
        opacity: 0.5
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
        fontSize: 32,
        color: Colors.primary
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary
    },
    layout: {
        gap: 24
    },
    desktopLayout: {
        flexDirection: "row",
        alignItems: "flex-start"
    },
    main: {
        flex: 1,
        minWidth: 0,
        gap: 24
    },
    summary: {
        gap: 24
    },
    desktopSummary: {
        width: 360,
        flexShrink: 0
    },
    section: {
        backgroundColor: "#1D1D1D",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        padding: 18,
        gap: 16
    },
    sectionTitle: {
        fontFamily: Fonts.headingBold,
        fontSize: 22,
        color: Colors.primary
    },
    field: {
        gap: 5
    },
    label: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.textSecondary
    },
    fieldValue: {
        fontFamily: Fonts.regular,
        fontSize: 14,
        color: Colors.text
    },
    item: {
        gap: 6
    },
    itemDivider: {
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
    error: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.error
    },
    success: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.success
    }
})