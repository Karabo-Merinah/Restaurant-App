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

            <View style={styles.icon}>
                {icon}
            </View>

            <Text style={styles.title}>{title}</Text>

            <Text style={styles.description}>{description}</Text>

            {buttonTitle && onPress && (
                <Button title={buttonTitle} onPress={onPress} />
            )}

        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 50,
        paddingHorizontal: 20,
        gap: 16
    },
    icon: {
        width: 100,
        height: 100,
        borderRadius: 50,
        borderWidth: 1,
        borderColor: Colors.border,
        alignItems: "center",
        justifyContent: "center"
    },
    title: {
        fontFamily: Fonts.headingBold,
        fontSize: 26,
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
    }
})