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
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        padding: 20,
        gap: 18
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8
    },
    title: {
        flex: 1,
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.textSecondary
    },
    icon: {
        width: 38,
        height: 38,
        borderRadius: 4,
        backgroundColor: Colors.border,
        alignItems: "center",
        justifyContent: "center"
    },
    value: {
        fontFamily: Fonts.headingBold,
        fontSize: 27,
        color: Colors.primary
    }
})