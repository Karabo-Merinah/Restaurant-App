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
            <Pressable style={styles.button} onPress={onDecrease} disabled={quantity <= 1}>
                <Minus size={20} color={quantity <= 1 ? Colors.textSecondary : Colors.primary} />
            </Pressable>
            <Text style={styles.quantity}>{quantity}</Text>
            <Pressable style={styles.button} onPress={onIncrease}>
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
        borderRadius: 4
    },
    button: {
        padding: 12
    },
    quantity: {
        fontFamily: Fonts.medium,
        fontSize: 16,
        color: Colors.text,
        minWidth: 35,
        textAlign: "center"
    }
})