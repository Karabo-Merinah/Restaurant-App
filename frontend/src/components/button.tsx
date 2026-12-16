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
        <Pressable style={[styles.button, outlined && styles.outlined, (disabled || loading) && styles.disabled]} onPress={onPress} disabled={disabled || loading} >
            {loading ? (
                <ActivityIndicator color={outlined ? Colors.primary : Colors.secondary} />
            ) : (
                <>
                    <Text style={[styles.title, outlined && styles.outlinedTitle]}>{title}</Text>
                    {showArrow && (
                        <ArrowUpRight size={20} color={outlined ? Colors.primary : Colors.secondary} />
                    )}
                </>
            )}
        </Pressable>
    )
}

const styles = StyleSheet.create({
    button: {
        backgroundColor: Colors.primary,
        padding: 15,
        borderRadius: 4,
        borderWidth: 1,
        borderColor: Colors.primary,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 12
    },
    title: {
        color: Colors.secondary,
        fontFamily: Fonts.medium,
        fontSize: 14
    },
    outlined: {
        backgroundColor: "transparent",
        borderColor: Colors.border
    },
    outlinedTitle: {
        color: Colors.primary
    },
    disabled: {
        opacity: 0.5
    }
})