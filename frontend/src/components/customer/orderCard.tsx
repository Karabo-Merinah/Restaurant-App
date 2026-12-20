import { View, Text, Pressable, StyleSheet } from "react-native"
import { ChevronRight, ReceiptText } from "lucide-react-native"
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
        <Pressable style={({ pressed }) => [styles.container, pressed && styles.pressed]} onPress={onPress} accessibilityRole="button">
            <View style={styles.header}>
                <View style={styles.icon}>
                    <ReceiptText size={24} color={Colors.primary} />
                </View>
                <View style={styles.details}>
                    <Text style={styles.heading}>Order #{order.id}</Text>
                    <Text style={styles.description}>{new Date(order.created_at).toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" })}</Text>
                </View>
                <ChevronRight size={20} color={Colors.primary} />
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
        flex: 1,
        backgroundColor: "#1D1D1D",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        padding: 16,
        gap: 16
    },
    pressed: {
        opacity: 0.8
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12
    },
    icon: {
        width: 42,
        height: 42,
        backgroundColor: Colors.background,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        justifyContent: "center",
        alignItems: "center"
    },
    details: {
        flex: 1,
        minWidth: 0,
        gap: 4
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 20,
        color: Colors.primary
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.textSecondary
    },
    row: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8
    },
    footer: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        paddingTop: 14,
        marginTop: "auto",
        gap: 8
    },
    total: {
        fontFamily: Fonts.semiBold,
        fontSize: 20,
        color: Colors.primary
    }
})
