import { View, Text, StyleSheet } from "react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface OrderStatusProps {
    status: string
}

export const OrderStatus = ({ status }: OrderStatusProps) => {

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
            <Text style={[styles.status, { color: getColor() }]}> {status.replace(/_/g, " ")}</Text>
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