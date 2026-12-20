import { View, Text, ScrollView, StyleSheet, Pressable, useWindowDimensions } from "react-native"
import { useState, useCallback } from "react"
import { useFocusEffect } from "expo-router"
import { useSelector } from "react-redux"
import { Users, ReceiptText, Wallet, Utensils, RefreshCw, BarChart3 } from "lucide-react-native"
import { RootState } from "@/store/store"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"
import { EmptyState } from "@/components/emptyState"
import { LoadingState } from "@/components/loadingState"
import { StatCard } from "@/components/admin/statCard"
import { RevenueChart } from "@/components/admin/revenueChart"
import { OrderStatusChart } from "@/components/admin/orderStatusChart"
import { DashboardStats, RevenueData, OrderStatusData, PopularItem } from "@/types/dashboard"
import { getDashboardStats, getDashboardOrders, getDashboardRevenue, getPopularItems } from "@/services/dashboardService"
import { getErrorMessage } from "@/utils/errorHandler"

export default function Dashboard() {

    const { width } = useWindowDimensions()

    const user = useSelector((state: RootState) => state.auth.user)

    const [stats, setStats] = useState<DashboardStats | null>(null)
    const [revenue, setRevenue] = useState<RevenueData[]>([])
    const [orderStatuses, setOrderStatuses] = useState<OrderStatusData[]>([])
    const [popularItems, setPopularItems] = useState<PopularItem[]>([])
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(true)

    const isDesktop = width >= 1200
    const cardWidth = isDesktop ? "23.5%" : width >= 400 ? "49%" : "100%"

    // get all dashboard information
    const loadDashboard = async () => {
        try {
            setLoading(true)
            setError("")

            const statsResponse = await getDashboardStats()
            const ordersResponse = await getDashboardOrders()
            const revenueResponse = await getDashboardRevenue()
            const popularResponse = await getPopularItems()

            setStats(statsResponse)
            setOrderStatuses(ordersResponse)
            setRevenue(revenueResponse)
            setPopularItems(popularResponse)

        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    useFocusEffect(
        useCallback(() => {
            loadDashboard()
        }, [])
    )

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <View style={[styles.content, isDesktop && styles.desktopContent]}>

                {/* dashboard heading */}
                <View style={styles.header}>
                    <View style={styles.headerDetails}>
                        <Text style={[styles.heading, isDesktop && styles.desktopHeading]}>Dashboard</Text>
                        <Text style={styles.description}>Welcome back{user?.first_name ? `, ${user.first_name}` : ""}.</Text>
                    </View>
                    <Pressable style={[styles.refreshButton, loading && styles.disabled]} onPress={loadDashboard} disabled={loading} accessibilityRole="button" accessibilityLabel="Refresh dashboard">
                        <RefreshCw size={20} color={Colors.primary} />
                    </Pressable>
                </View>

                {/* loading state */}
                {loading && <LoadingState message="Loading dashboard..." />}

                {/* error state */}
                {!loading && error !== "" && (
                    <EmptyState icon={<BarChart3 size={42} color={Colors.primary} />} title="Unable to Load Dashboard" description={error} buttonTitle="Try Again" onPress={loadDashboard} />
                )}

                {!loading && !error && (
                    <>
                        {/* dashboard statistics */}
                        <View style={styles.statsGrid}>

                            <View style={{ width: cardWidth }}>
                                <StatCard title="Total Customers" value={stats?.total_customers ?? "—"} icon={<Users size={21} color={Colors.primary} />} />
                            </View>

                            <View style={{ width: cardWidth }}>
                                <StatCard title="Total Orders" value={stats?.total_orders ?? "—"} icon={<ReceiptText size={21} color={Colors.primary} />} />
                            </View>

                            <View style={{ width: cardWidth }}>
                                <StatCard title="Total Revenue" value={stats ? `R${Number(stats.total_revenue).toFixed(2)}` : "—"} icon={<Wallet size={21} color={Colors.primary} />} />
                            </View>

                            <View style={{ width: cardWidth }}>
                                <StatCard title="Menu Items" value={stats?.total_menu_items ?? "—"} icon={<Utensils size={21} color={Colors.primary} />} />
                            </View>

                        </View>

                        {/* dashboard charts */}
                        <View style={[styles.charts, isDesktop && styles.desktopCharts]}>

                            <View style={styles.revenueChart}>
                                {revenue.length === 0 ? (
                                    <View style={styles.section}>
                                        <Text style={styles.sectionTitle}>Revenue Overview</Text>

                                        <EmptyState icon={<Wallet size={42} color={Colors.primary} />} title="No Revenue Data" description="Revenue information will appear here once paid orders are recorded." />
                                    </View>
                                ) : (
                                    <RevenueChart data={revenue} />
                                )}
                            </View>

                            <View style={styles.statusChart}>
                                {orderStatuses.length === 0 ? (
                                    <View style={styles.section}>
                                        <Text style={styles.sectionTitle}>Order Status</Text>

                                        <EmptyState icon={<ReceiptText size={42} color={Colors.primary} />} title="No Orders Yet" description="Order statistics will appear here once customers place orders." />
                                    </View>
                                ) : (
                                    <OrderStatusChart data={orderStatuses} />
                                )}
                            </View>

                        </View>

                        {/* popular menu items */}
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Popular Menu Items</Text>
                            <Text style={styles.description}>Best-selling meals based on paid orders.</Text>

                            {popularItems.length === 0 ? (
                                <EmptyState icon={<Utensils size={42} color={Colors.primary} />} title="No Popular Items Yet" description="Best-selling meals will appear here once customers complete their orders." />
                            ) : (
                                <>
                                    <View style={styles.tableHeader}>
                                        <Text style={[styles.tableHeading, styles.tableName]}>Menu Item</Text>
                                        <Text style={styles.tableHeading}>Quantity Sold</Text>
                                    </View>

                                    {popularItems.map((item, index) => (
                                        <View key={index} style={[styles.tableRow, index < popularItems.length - 1 && styles.tableDivider]}>
                                            <Text style={styles.itemName}>{index + 1}. {item.item_name}</Text>
                                            <Text style={styles.quantity}>{item.total_ordered}</Text>
                                        </View>
                                    ))}
                                </>
                            )}
                        </View>
                    </>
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
        maxWidth: 1600,
        alignSelf: "center",
        padding: 16,
        gap: 24
    },
    desktopContent: {
        padding: 32
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 12
    },
    headerDetails: {
        flex: 1,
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
        fontSize: 12,
        color: Colors.textSecondary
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
    statsGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        columnGap: "2%",
        rowGap: 16
    },
    charts: {
        gap: 20
    },
    desktopCharts: {
        flexDirection: "row"
    },
    revenueChart: {
        minWidth: 0,
        flex: 2
    },
    statusChart: {
        minWidth: 0,
        flex: 1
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
    tableHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 12,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
        paddingVertical: 14
    },
    tableHeading: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.textSecondary
    },
    tableName: {
        flex: 1
    },
    tableRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 12,
        gap: 12
    },
    tableDivider: {
        borderBottomWidth: 1,
        borderBottomColor: Colors.border
    },
    itemName: {
        flex: 1,
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.text
    },
    quantity: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.primary
    }
})