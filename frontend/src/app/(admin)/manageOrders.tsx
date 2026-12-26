import { View, Text, ScrollView, Pressable, StyleSheet, useWindowDimensions } from "react-native"
import { useState, useCallback } from "react"
import { useRouter, useFocusEffect } from "expo-router"
import { RefreshCw } from "lucide-react-native"
import { AdminPage } from "@/components/admin/adminPage"
import { AdminOrderCard } from "@/components/admin/adminOrderCard"
import { AdminOrderTable } from "@/components/admin/adminOrderTable"
import { EmptyState } from "@/components/emptyState"
import { LoadingState } from "@/components/loadingState"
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
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    const isDesktop = width >= 1000
    const cardWidth = width >= 1200 ? "32%" : width >= 600 ? "49%" : "100%"

    const loadOrders = async () => {
        try {
            setLoading(true)
            setError("")

            const response = await getAllOrders()

            setOrders(response)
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

    const clearFilters = () => {
        setSearch("")
        setSelectedFilter("all")
    }

    const filteredOrders = orders.filter(order => {
        const query = search.trim().toLowerCase()
        const customerName = `${order.first_name} ${order.last_name}`.toLowerCase()

        const matchesSearch = String(order.id).includes(query) || customerName.includes(query) || (order.email || "").toLowerCase().includes(query)

        const matchesStatus = selectedFilter === "all" || order.status === selectedFilter

        return matchesSearch && matchesStatus
    })

    const openOrderDetails = (order: AdminOrder) => {
        router.push({ pathname: "/manageOrderDetails", params: { id: order.id } })
    }

    return (
        <AdminPage title="Order Management" description="View customer orders and manage their progress.">
            <View style={styles.toolbar}>
                <View style={styles.search}>
                    <Input label="Search Orders" placeholder="Order ID, name or email" value={search} onChangeText={setSearch} />
                </View>

                <Pressable style={[styles.refreshButton, loading && styles.disabled]} onPress={loadOrders} disabled={loading} accessibilityRole="button" accessibilityLabel="Refresh orders">
                    <RefreshCw size={20} color={Colors.primary} />
                </Pressable>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
                {filters.map(filter => (
                    <Pressable key={filter.value} style={[styles.filter, selectedFilter === filter.value && styles.activeFilter]} onPress={() => setSelectedFilter(filter.value)}>
                        <Text style={[styles.filterText, selectedFilter === filter.value && styles.activeText]}>{filter.label}</Text>
                    </Pressable>
                ))}
            </ScrollView>

            {loading && <LoadingState message="Loading customer orders..." />}

            {!loading && error !== "" && (
              <EmptyState title="Unable to Load Orders" description={error} buttonTitle="Try Again" onPress={loadOrders} />
            )}

            {!loading && !error && (
                <>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.heading}>Orders ({filteredOrders.length})</Text>

                        {(search.trim() !== "" || selectedFilter !== "all") && (
                            <Pressable onPress={clearFilters}>
                                <Text style={styles.clearText}>Clear filters</Text>
                            </Pressable>
                        )}
                    </View>

                    {orders.length === 0 && (
                        <EmptyState image={require("../../../assets/images/empty-states/empty-folder.png")} title="No Orders Yet"
                            description="Customer orders will appear here once customers place orders."
                            buttonTitle="Refresh Orders" onPress={loadOrders} />
                    )}

                    {orders.length > 0 && filteredOrders.length === 0 && (
                        <EmptyState image={require("../../../assets/images/empty-states/empty-folder.png")} title="No Matching Orders"
                            description="No orders match your search or selected status. Try changing your filters."
                            buttonTitle="View All Orders" onPress={clearFilters} />
                    )}

                    {filteredOrders.length > 0 && (
                        isDesktop ? (
                            <AdminOrderTable orders={filteredOrders} onView={openOrderDetails} />
                        ) : (
                            <View style={styles.grid}>
                                {filteredOrders.map(order => (
                                    <View key={order.id} style={{ width: cardWidth }}>
                                        <AdminOrderCard order={order} onPress={() => openOrderDetails(order)} />
                                    </View>
                                ))}
                            </View>
                        )
                    )}
                </>
            )}
        </AdminPage>
    )
}

const styles = StyleSheet.create({
    toolbar: {
        flexDirection: "row",
        alignItems: "flex-end",
        gap: 12
    },
    search: {
        flex: 1,
        minWidth: 0
    },
    refreshButton: {
        width: 48,
        height: 48,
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
    filters: {
        gap: 10
    },
    filter: {
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        backgroundColor: "#1D1D1D",
        paddingHorizontal: 18,
        minHeight: 44,
        justifyContent: "center"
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
    activeText: {
        color: Colors.secondary
    },
    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 22,
        color: Colors.primary
    },
    clearButton: {
        minHeight: 44,
        justifyContent: "center"
    },
    link: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.primary
    },
    clearText: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.primary
    },
    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        columnGap: "2%",
        rowGap: 16
    }
})
