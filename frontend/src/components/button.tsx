import { Pressable, Text, StyleSheet, ActivityIndicator } from "react-native"
import { ArrowUpRight } from "lucide-react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface ButtonProps {
    title: string
    onPress: () => void
    loading?: boolean
    disabled?: boolean
    outlined?: boolean
    showArrow?: boolean
}

export const Button = ({ title, onPress, loading = false, disabled = false, outlined = false, showArrow = false }: ButtonProps) => {

    return (
        <Pressable style={({ pressed }) => [styles.button, outlined && styles.outlined, pressed && styles.pressed, (disabled || loading) && styles.disabled]} onPress={onPress} disabled={disabled || loading} accessibilityRole="button" accessibilityLabel={title} accessibilityState={{ disabled: disabled || loading, busy: loading }}>
            {loading ? (
                <ActivityIndicator color={outlined ? Colors.primary : Colors.secondary} />
            ) : (
                <>
                    <Text style={[styles.title, outlined && styles.outlinedTitle]}>{title}</Text>
                    {showArrow && <ArrowUpRight size={18} color={outlined ? Colors.primary : Colors.secondary} />}
                </>
            )}
        </Pressable>
    )
}

const styles = StyleSheet.create({
    button: {
        minHeight: 50,
        backgroundColor: Colors.primary,
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: Colors.primary,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 10
    },
    title: {
        color: Colors.secondary,
        fontFamily: Fonts.semiBold,
        fontSize: 14,
        textAlign: "center"
    },
    outlined: {
        backgroundColor: "transparent",
        borderColor: Colors.inputBorder
    },
    outlinedTitle: {
        color: Colors.primary
    },
    pressed: {
        opacity: 0.8
    },
    disabled: {
        opacity: 0.5
    }
})