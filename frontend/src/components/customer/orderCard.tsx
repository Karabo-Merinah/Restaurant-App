import { View, Text, Pressable, StyleSheet } from "react-native"
import { ArrowUpRight, ReceiptText } from "lucide-react-native"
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
                <View style={styles.icon}>
                    <ReceiptText size={24} color={Colors.primary} />
                </View>
                <View style={styles.details}>
                    <Text style={styles.heading}>Order #{order.id}</Text>
                    <Text style={styles.description}>
                        {new Date(order.created_at).toLocaleDateString("en-ZA")}
                    </Text>
                </View>
                <ArrowUpRight size={22} color={Colors.primary} />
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
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        padding: 18,
        gap: 18
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: 14
    },
    icon: {
        width: 48,
        height: 48,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 4,
        justifyContent: "center",
        alignItems: "center"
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
    row: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between"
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