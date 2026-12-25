import { View, Text, StyleSheet } from "react-native"
import { OrderStatusData } from "@/types/dashboard"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface OrderStatusChartProps {
    data: OrderStatusData[]
}

export const OrderStatusChart = ({ data }: OrderStatusChartProps) => {

    const totalOrders = data.reduce((total, item) => total + Number(item.total_orders), 0)

    return (
        <View style={styles.container}>
            <Text style={styles.heading}>Order Status</Text>
            <Text style={styles.description}>Distribution of customer orders</Text>

            {data.map(item => {
                const percentage = totalOrders > 0 ? (Number(item.total_orders) / totalOrders) * 100 : 0

                return (
                    <View key={item.status} style={styles.item}>
                        <View style={styles.row}>
                            <Text style={styles.label}>{item.status.replaceAll("_", " ")}</Text>
                            <Text style={styles.count}>{item.total_orders} ({percentage.toFixed(0)}%)</Text>
                        </View>
                        <View style={styles.track}>
                            <View style={[styles.bar, { width: `${percentage}%` }]} />
                        </View>
                    </View>
                )
            })}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        minWidth: 0,
        backgroundColor: "#1D1D1D",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        padding: 18,
        gap: 14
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
    item: {
        gap: 8
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 6
    },
    label: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.text,
        textTransform: "capitalize"
    },
    count: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.primary
    },
    track: {
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.border,
        overflow: "hidden"
    },
    bar: {
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.primary
    }
})
