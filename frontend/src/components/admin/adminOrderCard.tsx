import { View, Text, StyleSheet } from "react-native"
import { AdminOrder } from "@/types/order"
import { OrderStatus } from "@/components/customer/orderStatus"
import { Button } from "@/components/button"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface AdminOrderCardProps {
    order: AdminOrder
    onPress: () => void
}

export const AdminOrderCard = ({ order, onPress }: AdminOrderCardProps) => {

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.row}>
                    <Text style={styles.heading}>Order #{order.id}</Text>
                    <OrderStatus status={order.status} paymentStatus={order.payment_status} />
                </View>
                <Text style={styles.description}>{new Date(order.created_at).toLocaleString("en-ZA", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.customer}>
                <Text style={styles.label}>Customer</Text>
                <Text style={styles.name}>{order.first_name} {order.last_name}</Text>
                <Text style={styles.description}>{order.email}</Text>
            </View>
            <View style={styles.row}>
                <Text style={styles.description}>Payment Status</Text>
                <OrderStatus status={order.payment_status} />
            </View>
            <View style={styles.footer}>
                <View style={styles.row}>
                    <Text style={styles.description}>Total Amount</Text>
                    <Text style={styles.total}>R{Number(order.total_amount).toFixed(2)}</Text>
                </View>
                <Button title="View Order Details" outlined onPress={onPress} />
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#1D1D1D",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        padding: 16,
        gap: 14
    },
    header: {
        gap: 6
    },
    row: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 20,
        color: Colors.primary
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        lineHeight: 19,
        color: Colors.textSecondary
    },
    label: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.textSecondary
    },
    customer: {
        gap: 4
    },
    name: {
        fontFamily: Fonts.medium,
        fontSize: 14,
        color: Colors.text
    },
    total: {
        fontFamily: Fonts.semiBold,
        fontSize: 20,
        color: Colors.primary
    },
    divider: {
        height: 1,
        backgroundColor: Colors.border
    },
    footer: {
        marginTop: "auto",
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        paddingTop: 14,
        gap: 14
    }
})
