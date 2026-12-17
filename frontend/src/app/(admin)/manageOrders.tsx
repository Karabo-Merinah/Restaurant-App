import { View, Text, ScrollView, Pressable, StyleSheet, useWindowDimensions } from "react-native"
import { useState, useCallback } from "react"
import { useRouter, useFocusEffect } from "expo-router"
import { RefreshCw } from "lucide-react-native"
import { AdminPage } from "@/components/admin/adminPage"
import { AdminOrderCard } from "@/components/admin/adminOrderCard"
import { Input } from "@/components/input"
import { AdminOrder } from "@/types/order"
import { getAllOrders } from "@/services/orderService"
import { getErrorMessage } from "@/utils/errorHandler"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

const filters = [
    { label: "All", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Confirmed", value: "confirmed" },
    { label: "Preparing", value: "preparing" },
    { label: "Out for Delivery", value: "out_for_delivery" },
    { label: "Delivered", value: "delivered" },
    { label: "Cancelled", value: "cancelled" }
]

export default function ManageOrders() {

    const router = useRouter()
    const { width } = useWindowDimensions()

    const [orders, setOrders] = useState<AdminOrder[]>([])
    const [search, setSearch] = useState("")
    const [selectedFilter, setSelectedFilter] = useState("all")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    // get all customer orders
    const loadOrders = async () => {
        try {
            setLoading(true)
            setError("")

            const response = await getAllOrders()

            setOrders(response.orders)

        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    useFocusEffect(
        useCallback(() => {
            loadOrders()
        }, [])
    )

    // filter orders by status and customer information
    const filteredOrders = orders.filter(order => {

        const query = search.trim().toLowerCase()
        const customerName = `${order.first_name} ${order.last_name}`.toLowerCase()
        const matchesSearch = String(order.id).includes(query) || customerName.includes(query) || (order.email || "").toLowerCase().includes(query)
        const matchesStatus = selectedFilter === "all" || order.status === selectedFilter

        return matchesSearch && matchesStatus
    })

    return (
        <AdminPage title="Order Management" description="View customer orders and manage their progress.">

            <View style={styles.toolbar}>
                <View style={styles.search}>
                    <Input label="Search Orders" placeholder="Search by order ID, name or email..." value={search} onChangeText={setSearch} />
                </View>
                <Pressable style={styles.refreshButton} onPress={loadOrders} disabled={loading}>
                    <RefreshCw size={22} color={Colors.primary} />
                </Pressable>

            </View>

            {/* order status filters */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>

                {filters.map(filter => (
                    <Pressable key={filter.value} style={[styles.filter, selectedFilter === filter.value && styles.activeFilter]} onPress={() => setSelectedFilter(filter.value)}>
                        <Text style={[styles.filterText, selectedFilter === filter.value && styles.activeText]}>
                            {filter.label}
                        </Text>

                    </Pressable>
                ))}

            </ScrollView>

            {error !== "" && <Text style={styles.error}>{error}</Text>}

            {loading && <Text style={styles.description}>Loading orders...</Text>}

            <Text style={styles.heading}>Orders ({filteredOrders.length})</Text>

            {/* customer orders */}
            <View style={styles.grid}>

                {filteredOrders.map(order => (
                    <View key={order.id} style={{ width: width >= 1200 ? "32%" : width >= 600 ? "49%" : "100%" }}>

                        <AdminOrderCard order={order} onPress={() => router.push({ pathname: "/manageOrderDetails", params: { id: order.id } })} />

                    </View>
                ))}

            </View>

        </AdminPage>
    )
}

const styles = StyleSheet.create({
    toolbar: {
        flexDirection: "row",
        alignItems: "flex-end",
        gap: 16
    },
    search: {
        flex: 1
    },
    refreshButton: {
        padding: 14,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 4
    },
    filters: {
        gap: 10
    },
    filter: {
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 4,
        paddingHorizontal: 18,
        paddingVertical: 10
    },
    activeFilter: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary
    },
    filterText: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.textSecondary
    },
    activeText: {
        color: Colors.secondary
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 24,
        color: Colors.primary
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.textSecondary
    },
    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        columnGap: "2%",
        rowGap: 20
    },
    error: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.error
    }
})