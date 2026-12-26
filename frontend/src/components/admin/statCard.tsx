import { View, Text, StyleSheet } from "react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface StatCardProps {
    title: string
    value: string | number
}

export const StatCard = ({ title, value }: StatCardProps) => {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.value}>{value}</Text>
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
        padding: 14,
        gap: 16
    },
    title: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        lineHeight: 18,
        color: Colors.textSecondary
    },
    value: {
        fontFamily: Fonts.headingBold,
        fontSize: 26,
        color: Colors.primary,
        marginTop: "auto"
    }
})
