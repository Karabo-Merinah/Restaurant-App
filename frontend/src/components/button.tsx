import { Pressable, Text, StyleSheet, ActivityIndicator } from "react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface ButtonProps {
    title: string
    onPress: () => void
    loading?: boolean
    disabled?: boolean
    outlined?: boolean
}

export const Button = ({ title, onPress, loading = false, disabled = false, outlined = false }: ButtonProps) => {
    return (
        <Pressable style={[styles.button, outlined && styles.outlined, (disabled || loading) && styles.disabled]} onPress={onPress} disabled={disabled || loading}>
            {loading ? (
                <ActivityIndicator color={outlined ? Colors.secondary : Colors.white} />
            ) : (
                <Text style={[styles.title, outlined && styles.outlinedTitle]}>{title}</Text>
            )}
        </Pressable>
    )
}

const styles = StyleSheet.create({
    button: {
        backgroundColor: Colors.secondary,
        padding: 16,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: Colors.secondary,
        alignItems: "center",
        justifyContent: "center"
    },
    title: {
        color: Colors.white,
        fontFamily: Fonts.semiBold,
        fontSize: 15
    },
    outlined: {
        backgroundColor: Colors.white
    },
    outlinedTitle: {
        color: Colors.secondary
    },
    disabled: {
        opacity: 0.5
    }
})