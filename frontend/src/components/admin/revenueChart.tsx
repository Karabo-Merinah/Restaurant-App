import { View, Text, ScrollView, StyleSheet } from "react-native"
import { RevenueData } from "@/types/dashboard"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface RevenueChartProps {
    data: RevenueData[]
}

export const RevenueChart = ({ data }: RevenueChartProps) => {

    // get the highest revenue for calculating bar heights
    const maxRevenue = Math.max(...data.map(item => Number(item.total_revenue)), 1)
    return (
        <View style={styles.container}>
            <Text style={styles.heading}>Revenue Overview</Text>
            <Text style={styles.description}>Monthly revenue from paid orders</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chart}>
                {data.map((item, index) => (
                    <View key={index} style={styles.column}>
                        <Text style={styles.amount}>R{Number(item.total_revenue).toFixed(0)}</Text>
                        <View style={styles.barContainer}>
                            <View style={[styles.bar, { height: (Number(item.total_revenue) / maxRevenue) * 180 }]} />
                        </View>
                        <Text style={styles.month}>{item.month}</Text>
                    </View>
                ))}
            </ScrollView>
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
        gap: 12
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
    chart: {
        flexGrow: 1,
        justifyContent: "space-around",
        gap: 16,
        paddingTop: 24
    },
    column: {
        minWidth: 48,
        alignItems: "center",
        gap: 10
    },
    amount: {
        fontFamily: Fonts.regular,
        fontSize: 10,
        color: Colors.textSecondary
    },
    barContainer: {
        height: 180,
        justifyContent: "flex-end"
    },
    bar: {
        width: 32,
        borderTopLeftRadius: 4,
        borderTopRightRadius: 4,
        backgroundColor: Colors.primary
    },
    month: {
        fontFamily: Fonts.regular,
        fontSize: 11,
        color: Colors.textSecondary
    }
})