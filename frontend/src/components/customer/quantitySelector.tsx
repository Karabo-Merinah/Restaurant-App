import { View, Text, Pressable, StyleSheet } from "react-native"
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
            <Pressable style={styles.button} onPress={onDecrease} disabled={quantity <= 1}>
                <Text style={[styles.symbol, quantity <= 1 && styles.disabledSymbol]}>−</Text>
            </Pressable>

            <Text style={styles.quantity}>{quantity}</Text>

            <Pressable style={styles.button} onPress={onIncrease}>
                <Text style={styles.symbol}>+</Text>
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
        minWidth: 44,
        minHeight: 44,
        alignItems: "center",
        justifyContent: "center"
    },
    symbol: {
        fontFamily: Fonts.medium,
        fontSize: 22,
        color: Colors.primary
    },
    disabledSymbol: {
        color: Colors.textSecondary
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
