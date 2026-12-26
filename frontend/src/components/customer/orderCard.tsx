import { View, Text, Pressable, StyleSheet } from "react-native"
import { Order } from "@/types/order"
import { OrderStatus } from "@/components/customer/orderStatus"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface OrderCardProps {
    order: Order
    onPress: () => void
}

export const OrderCard = ({ order, onPress }: OrderCardProps) => {
    return (
        <Pressable style={styles.container} onPress={onPress}>
            <View style={styles.header}>
                <View style={styles.details}>
                    <Text style={styles.heading}>Order #{order.id}</Text>

                    <Text style={styles.description}>
                        {new Date(order.created_at).toLocaleDateString("en-ZA")}
                    </Text>
                </View>

                <Text style={styles.viewText}>View details</Text>
            </View>

            <View style={styles.row}>
                <Text style={styles.description}>Order Status</Text>
                <OrderStatus status={order.status} paymentStatus={order.payment_status} />
            </View>

            <View style={styles.row}>
                <Text style={styles.description}>Payment Status</Text>
                <OrderStatus status={order.payment_status} />
            </View>

            <View style={styles.footer}>
                <Text style={styles.description}>Total Amount</Text>
                <Text style={styles.total}>R{Number(order.total_amount).toFixed(2)}</Text>
            </View>
        </Pressable>
    )
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        padding: 18,
        gap: 18
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 14
    },
    details: {
        flex: 1,
        gap: 5
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 21,
        color: Colors.primary
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.textSecondary
    },
    viewText: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.primary
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10
    },
    footer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        paddingTop: 16
    },
    total: {
        fontFamily: Fonts.semiBold,
        fontSize: 20,
        color: Colors.primary
    }
})