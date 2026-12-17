import { View, Text, StyleSheet } from "react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface OrderStatusProps {
    status: string
    paymentStatus?: string
}

export const OrderStatus = ({ status, paymentStatus }: OrderStatusProps) => {

    // display order received after successful payment
    const label = status === "pending" && paymentStatus === "paid" ? "Order Received" : status.replaceAll("_", " ")

    const getColor = () => {
        if (status === "delivered" || status === "paid") {
            return Colors.success
        }
        if (status === "cancelled" || status === "failed") {
            return Colors.error
        }
        return Colors.primary
    }

    return (
        <View style={[styles.container, { borderColor: getColor() }]}>
            <Text style={[styles.status, { color: getColor() }]}>{label}</Text>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        alignSelf: "flex-start",
        borderWidth: 1,
        borderRadius: 4,
        paddingHorizontal: 12,
        paddingVertical: 6
    },
    status: {
        fontFamily: Fonts.medium,
        fontSize: 11,
        textTransform: "capitalize"
    }
})