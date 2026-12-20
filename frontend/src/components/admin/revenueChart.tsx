import { View, Text, ScrollView, StyleSheet } from "react-native"
import { RevenueData } from "@/types/dashboard"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface RevenueChartProps {
    data: RevenueData[]
}

export const RevenueChart = ({ data }: RevenueChartProps) => {

    // get the highest revenue for calculating bar heights
    const maxRevenue = Math.max(...data.map(item => Number(item.revenue)), 0) || 1

    return (
        <View style={styles.container}>
            <Text style={styles.heading}>Revenue Overview</Text>
            <Text style={styles.description}>Monthly revenue from paid orders</Text>

            <ScrollView horizontal showsHorizontalScrollIndicator={true} contentContainerStyle={styles.chart}>
                {data.map((item, index) => (
                    <View key={index} style={styles.column} accessible accessibilityLabel={`${item.month}: R${Number(item.revenue).toFixed(2)}`}>
                        <View style={styles.barContainer}>
                            <Text style={styles.amount}>R{Number(item.revenue).toFixed(2)}</Text>
                            <View style={[styles.bar, { height: (Number(item.revenue) / maxRevenue) * 180 }]} />
                        </View>
                        <View style={styles.baseline} />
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
        minWidth: 0,
        backgroundColor: "#1D1D1D",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        padding: 18,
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
    chart: {
        flexGrow: 1,
        justifyContent: "space-around",
        paddingTop: 18,
        paddingBottom: 12
    },
    column: {
        minWidth: 88,
        alignItems: "center",
        flexGrow: 1
    },
    amount: {
        fontFamily: Fonts.medium,
        fontSize: 10,
        color: Colors.text,
        marginBottom: 6,
        textAlign: "center"
    },
    barContainer: {
        height: 210,
        justifyContent: "flex-end",
        alignItems: "center",
        paddingHorizontal: 8
    },
    bar: {
        width: 30,
        borderTopLeftRadius: 4,
        borderTopRightRadius: 4,
        backgroundColor: Colors.primary
    },
    baseline: {
        width: "100%",
        height: 1,
        backgroundColor: Colors.border
    },
    month: {
        fontFamily: Fonts.regular,
        fontSize: 11,
        color: Colors.textSecondary,
        marginTop: 10,
        textAlign: "center"
    }
})
