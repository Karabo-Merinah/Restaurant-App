import { View, Text, ActivityIndicator, StyleSheet } from "react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface LoadingStateProps {
    message?: string
}

export const LoadingState = ({ message = "Loading..." }: LoadingStateProps) => {

    return (
        <View style={styles.container} accessibilityRole="progressbar" accessibilityState={{ busy: true }} accessibilityLabel={message}>
            <ActivityIndicator size="small" color={Colors.primary} />
            <Text style={styles.message}>{message}</Text>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 36,
        paddingHorizontal: 16,
        gap: 12
    },
    message: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary,
        textAlign: "center"
    }
})
