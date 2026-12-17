import { View, Text, ActivityIndicator, StyleSheet } from "react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface LoadingStateProps {
    message?: string
}

export const LoadingState = ({ message = "Loading..." }: LoadingStateProps) => {

    return (
        <View style={styles.container}>

            <ActivityIndicator size="large" color={Colors.primary} />

            <Text style={styles.message}>{message}</Text>

        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 50,
        gap: 16
    },
    message: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary
    }
})