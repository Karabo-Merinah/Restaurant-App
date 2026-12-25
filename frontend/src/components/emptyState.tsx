import { View, Text, StyleSheet } from "react-native"
import { ReactNode } from "react"
import { Button } from "@/components/button"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface EmptyStateProps {
    icon: ReactNode
    title: string
    description: string
    buttonTitle?: string
    onPress?: () => void
}

export const EmptyState = ({ icon, title, description, buttonTitle, onPress }: EmptyStateProps) => {

    return (
        <View style={styles.container}>
            <View style={styles.icon}>{icon}</View>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.description}>{description}</Text>
            {buttonTitle && onPress ? (
                <View style={styles.button}>
                    <Button title={buttonTitle} onPress={onPress} />
                </View>
            ) : null}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 32,
        paddingHorizontal: 16,
        gap: 12
    },
    icon: {
        width: 76,
        height: 76,
        borderRadius: 38,
        backgroundColor: "#1D1D1D",
        borderWidth: 1,
        borderColor: Colors.border,
        alignItems: "center",
        justifyContent: "center"
    },
    title: {
        fontFamily: Fonts.headingBold,
        fontSize: 24,
        color: Colors.primary,
        textAlign: "center"
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary,
        textAlign: "center",
        maxWidth: 350,
        lineHeight: 22
    },
    button: {
        marginTop: 6
    }
})
