import { View, Text, ScrollView, StyleSheet, Pressable, useWindowDimensions } from "react-native"
import { useState, useCallback } from "react"
import { useRouter, useFocusEffect } from "expo-router"
import { useSelector } from "react-redux"
import { ReceiptText, LogIn } from "lucide-react-native"
import { RootState } from "@/store/store"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"
import { EmptyState } from "@/components/emptyState"
import { LoadingState } from "@/components/loadingState"
import { OrderCard } from "@/components/customer/orderCard"
import { Order } from "@/types/order"
import { getUserOrders } from "@/services/orderService"
import { getErrorMessage } from "@/utils/errorHandler"

function OrdersContent() {

    const router = useRouter()
    const { width } = useWindowDimensions()
    const user = useSelector((state: RootState) => state.auth.user)
    const [orders, setOrders] = useState<Order[]>([])
    const [selectedFilter, setSelectedFilter] = useState("All")
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    const isDesktop = width >= 1000
    const cardWidth = isDesktop ? "32%" : width >= 720 ? "49%" : "100%"

    // get customer orders
    const loadOrders = async () => {
        if (!user) return

        try {
            setLoading(true)
            setError("")
            setOrders([])

            const response: Order[] = await getUserOrders()

            // check that the orders belong to the logged in user
            if (!Array.isArray(response) || response.some(order => order.user_id !== user.id)) {
                setError("Could not retrieve your orders securely.")
                return
            }

            setOrders(response)

        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    useFocusEffect(
        useCallback(() => {
            if (user) {
                loadOrders()
            } else {
                setOrders([])
                setLoading(false)
            }
        }, [user])
    )

    // filter orders by their current status
    const filteredOrders = orders.filter(order => {

        if (selectedFilter === "Active") {
            return !["delivered", "cancelled"].includes(order.status)
        }

        if (selectedFilter === "Completed") {
            return order.status === "delivered"
        }

        if (selectedFilter === "Cancelled") {
            return order.status === "cancelled"
        }

        return true
    })

    // guest users must sign in to view orders
    if (!user) {
        return (
            <View style={styles.guestContainer}>
                <EmptyState icon={<LogIn size={42} color={Colors.primary} />} title="Sign In Required" description="Sign in to view and keep track of your orders." buttonTitle="Sign In" onPress={() => router.push("/login")} />
            </View>
        )
    }

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <View style={[styles.content, isDesktop && styles.desktopContent]}>

                {/* page heading */}
                <View style={styles.header}>
                    <Text style={[styles.heading, isDesktop && styles.desktopHeading]}>My Orders</Text>
                    {!loading && !error && <Text style={styles.description}>{orders.length} {orders.length === 1 ? "order" : "orders"}</Text>}
                </View>

                {/* order filters */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
                    {["All", "Active", "Completed", "Cancelled"].map(filter => (
                        <Pressable key={filter} style={[styles.filter, selectedFilter === filter && styles.activeFilter]} onPress={() => setSelectedFilter(filter)} accessibilityRole="button" accessibilityState={{ selected: selectedFilter === filter }}>
                            <Text style={[styles.filterText, selectedFilter === filter && styles.activeFilterText]}>{filter}</Text>
                        </Pressable>
                    ))}
                </ScrollView>

                {/* loading state */}
                {loading && <LoadingState message="Loading your orders..." />}

                {/* error state */}
                {!loading && error !== "" && (
                    <EmptyState icon={<ReceiptText size={42} color={Colors.primary} />} title="Unable to Load Orders" description={error} buttonTitle="Try Again" onPress={loadOrders} />
                )}

                {/* no customer orders */}
                {!loading && !error && orders.length === 0 && (
                    <EmptyState icon={<ReceiptText size={42} color={Colors.primary} />} title="No Orders Yet" description="Your orders will appear here once you place an order." buttonTitle="Explore Menu" onPress={() => router.push("/menu")} />
                )}

                {/* no orders matching the selected filter */}
                {!loading && !error && orders.length > 0 && filteredOrders.length === 0 && (
                    <EmptyState icon={<ReceiptText size={42} color={Colors.primary} />} title="No Matching Orders" description="There are no orders matching the selected filter." buttonTitle="View All Orders" onPress={() => setSelectedFilter("All")} />
                )}

                {/* customer orders */}
                {!loading && !error && filteredOrders.length > 0 && (
                    <View style={styles.grid}>
                        {filteredOrders.map(order => (
                            <View key={order.id} style={{ width: cardWidth }}>
                                <OrderCard order={order} onPress={() => router.push({ pathname: "/orderDetails", params: { id: order.id } })} />
                            </View>
                        ))}
                    </View>
                )}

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
    desktopContent: {
        paddingHorizontal: 48,
        paddingVertical: 32
    },
    header: {
        gap: 6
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
    filters: {
        gap: 10
    },
    filter: {
        paddingHorizontal: 20,
        minHeight: 44,
        justifyContent: "center",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        backgroundColor: "#1D1D1D"
    },
    activeFilter: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary
    },
    filterText: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.textSecondary
    },
    activeFilterText: {
        color: Colors.secondary
    },
    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        columnGap: "2%",
        rowGap: 16
    },
    guestContainer: {
        flex: 1,
        width: "100%",
        maxWidth: 450,
        alignSelf: "center",
        justifyContent: "center",
        padding: 24
    }
})

export default function Orders() {

    const user = useSelector((state: RootState) => state.auth.user)

    return <OrdersContent key={user?.id ?? "guest"} />
}
