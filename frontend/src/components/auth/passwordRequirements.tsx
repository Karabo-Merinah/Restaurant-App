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
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        padding: 16,
        gap: 4
    },
    heading: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.primary,
        marginBottom: 6
    },
    text: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        lineHeight: 20,
        color: Colors.textSecondary
    }
})