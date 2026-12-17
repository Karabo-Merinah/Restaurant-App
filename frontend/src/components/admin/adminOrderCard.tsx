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
            <View style={styles.row}>
                <Text style={styles.heading}>Order #{order.id}</Text>
                <OrderStatus status={order.status} paymentStatus={order.payment_status} />
            </View>
            <Text style={styles.description}>{new Date(order.created_at).toLocaleString("en-ZA")}</Text>
            <View style={styles.divider} />
            <Text style={styles.label}>Customer</Text>
            <Text style={styles.name}>{order.first_name} {order.last_name} </Text>
            <Text style={styles.description}>{order.email}</Text>
            <View style={styles.row}>
                <Text style={styles.description}>Payment Status</Text>
                <OrderStatus status={order.payment_status} />
            </View>
            <View style={styles.row}>
                <Text style={styles.description}>Total Amount</Text>
                <Text style={styles.total}>R{Number(order.total_amount).toFixed(2)}</Text>
            </View>

            <Button title="View Order Details" outlined onPress={onPress} />

        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        padding: 20,
        gap: 14
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 22,
        color: Colors.primary
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.textSecondary
    },
    label: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.textSecondary
    },
    name: {
        fontFamily: Fonts.medium,
        fontSize: 15,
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
    }
})