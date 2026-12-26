import { View, Text, Pressable, StyleSheet } from "react-native"
import { AdminOrder } from "@/types/order"
import { OrderStatus } from "@/components/customer/orderStatus"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface AdminOrderTableProps {
    orders: AdminOrder[]
    onView: (order: AdminOrder) => void
}

const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-ZA", {
        day: "numeric",
        month: "short",
        year: "numeric"
    })
}

export const AdminOrderTable = ({ orders, onView }: AdminOrderTableProps) => {
    return (
        <View style={styles.container}>
            <View style={[styles.row, styles.headerRow]}>
                <Text style={[styles.heading, styles.orderColumn]}>Order ID</Text>
                <Text style={[styles.heading, styles.customerColumn]}>Customer</Text>
                <Text style={[styles.heading, styles.statusColumn]}>Status</Text>
                <Text style={[styles.heading, styles.paymentColumn]}>Payment</Text>
                <Text style={[styles.heading, styles.totalColumn]}>Total</Text>
                <Text style={[styles.heading, styles.dateColumn]}>Date</Text>
                <Text style={[styles.heading, styles.actionColumn]}>Action</Text>
            </View>

            {orders.map(order => (
                <View key={order.id} style={styles.row}>
                    <Text style={[styles.value, styles.orderColumn]}>#{order.id}</Text>

                    <View style={styles.customerColumn}>
                        <Text style={styles.value}>{order.first_name} {order.last_name}</Text>
                        <Text style={styles.secondary}>{order.email}</Text>
                    </View>

                    <View style={styles.statusColumn}>
                        <OrderStatus status={order.status} paymentStatus={order.payment_status} />
                    </View>

                    <View style={styles.paymentColumn}>
                        <OrderStatus status={order.payment_status} />
                    </View>

                    <Text style={[styles.value, styles.totalColumn]}>
                        R{Number(order.total_amount).toFixed(2)}
                    </Text>

                    <Text style={[styles.secondary, styles.dateColumn]}>
                        {formatDate(order.created_at)}
                    </Text>

                    <Pressable style={styles.actionColumn} onPress={() => onView(order)} accessibilityRole="button">
                        <Text style={styles.actionText}>View details</Text>
                    </Pressable>
                </View>
            ))}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        overflow: "hidden"
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        minHeight: 72,
        paddingHorizontal: 16,
        gap: 12,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border
    },
    headerRow: {
        minHeight: 48,
        backgroundColor: Colors.background
    },
    heading: {
        fontFamily: Fonts.medium,
        fontSize: 11,
        color: Colors.textSecondary,
        textTransform: "uppercase"
    },
    value: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.text
    },
    secondary: {
        fontFamily: Fonts.regular,
        fontSize: 11,
        color: Colors.textSecondary,
        marginTop: 4
    },
    orderColumn: {
        width: 78
    },
    customerColumn: {
        flex: 1.5,
        minWidth: 150
    },
    statusColumn: {
        width: 120
    },
    paymentColumn: {
        width: 105
    },
    totalColumn: {
        width: 95
    },
    dateColumn: {
        width: 105
    },
    actionColumn: {
        width: 90
    },
    actionText: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.primary
    }
})