import { View, Text, Pressable, StyleSheet } from "react-native"
import { Check } from "lucide-react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface OptionSelectorProps {
    name: string
    price: number
    selected: boolean
    onPress: () => void
}

export const OptionSelector = ({ name, price, selected, onPress }: OptionSelectorProps) => {
    return (
        <Pressable style={({ pressed }) => [styles.container, selected && styles.selectedContainer, pressed && styles.pressed]} onPress={onPress} accessibilityRole="checkbox" accessibilityState={{ checked: selected }}>
            <View style={[styles.checkbox, selected && styles.selectedCheckbox]}>
                {selected && <Check size={15} color={Colors.secondary} />}
            </View>
            <Text style={styles.name}>{name}</Text>
            <Text style={styles.price}>{price === 0 ? "Included" : `+ R${price.toFixed(2)}`}</Text>
        </Pressable>
    )
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        minHeight: 52,
        padding: 14,
        gap: 12,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        backgroundColor: "#1D1D1D"
    },
    selectedContainer: {
        borderColor: Colors.primary,
        backgroundColor: "#292520"
    },
    pressed: {
        opacity: 0.8
    },
    checkbox: {
        width: 22,
        height: 22,
        borderWidth: 1,
        borderColor: Colors.textSecondary,
        borderRadius: 4,
        alignItems: "center",
        justifyContent: "center"
    },
    selectedCheckbox: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary
    },
    name: {
        flex: 1,
        fontFamily: Fonts.regular,
        fontSize: 14,
        color: Colors.text
    },
    price: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.primary
    }
})
