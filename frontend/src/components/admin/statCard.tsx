import { View, Text, StyleSheet } from "react-native"
import { ReactNode } from "react"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface StatCardProps {
    title: string
    value: string | number
    icon: ReactNode
}

export const StatCard = ({ title, value, icon }: StatCardProps) => {
    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>{title}</Text>
                <View style={styles.icon}>{icon}</View>
            </View>
            <Text style={styles.value}>{value}</Text>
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
        padding: 14,
        gap: 16
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 6
    },
    title: {
        flex: 1,
        fontFamily: Fonts.medium,
        fontSize: 12,
        lineHeight: 18,
        color: Colors.textSecondary
    },
    icon: {
        width: 34,
        height: 34,
        borderRadius: 6,
        backgroundColor: Colors.background,
        borderWidth: 1,
        borderColor: Colors.border,
        alignItems: "center",
        justifyContent: "center"
    },
    value: {
        fontFamily: Fonts.headingBold,
        fontSize: 26,
        color: Colors.primary,
        marginTop: "auto"
    }
})
