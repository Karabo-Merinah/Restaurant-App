import { View, Text, Pressable, StyleSheet } from "react-native"
import { Minus, Plus } from "lucide-react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface QuantitySelectorProps {
    quantity: number
    onIncrease: () => void
    onDecrease: () => void
}

export const QuantitySelector = ({ quantity, onIncrease, onDecrease }: QuantitySelectorProps) => {
    return (
        <View style={styles.container}>
            <Pressable style={({ pressed }) => [styles.button, quantity <= 1 && styles.disabled, pressed && styles.pressed]} onPress={onDecrease} disabled={quantity <= 1} accessibilityRole="button" accessibilityLabel="Decrease quantity" accessibilityState={{ disabled: quantity <= 1 }}>
                <Minus size={20} color={Colors.primary} />
            </Pressable>
            <Text style={styles.quantity}>{quantity}</Text>
            <Pressable style={({ pressed }) => [styles.button, pressed && styles.pressed]} onPress={onIncrease} accessibilityRole="button" accessibilityLabel="Increase quantity">
                <Plus size={20} color={Colors.primary} />
            </Pressable>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: "#1D1D1D",
        borderRadius: 8,
        overflow: "hidden"
    },
    button: {
        width: 44,
        height: 44,
        justifyContent: "center",
        alignItems: "center"
    },
    disabled: {
        opacity: 0.4
    },
    pressed: {
        backgroundColor: Colors.border
    },
    quantity: {
        fontFamily: Fonts.medium,
        fontSize: 16,
        color: Colors.text,
        minWidth: 36,
        paddingHorizontal: 4,
        textAlign: "center"
    }
})
