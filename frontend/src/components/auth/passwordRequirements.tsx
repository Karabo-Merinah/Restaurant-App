import { View, Text, StyleSheet } from "react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

export const PasswordRequirements = () => {

    return (
        <View style={styles.container}>
            <Text style={styles.heading}>Password requirements</Text>

            <Text style={styles.text}>• At least 8 characters</Text>
            <Text style={styles.text}>• At least one uppercase letter</Text>
            <Text style={styles.text}>• At least one lowercase letter</Text>
            <Text style={styles.text}>• At least one number</Text>
            <Text style={styles.text}>• At least one special character</Text>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: "#202020",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 4,
        padding: 14,
        gap: 6
    },
    heading: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.primary,
        marginBottom: 4
    },
    text: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.textSecondary
    }
})