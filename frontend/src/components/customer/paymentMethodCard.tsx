import { View, Text, Pressable, StyleSheet } from "react-native"
import { PaymentMethod } from "@/types/paymentMethod"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface PaymentMethodCardProps {
    method: PaymentMethod
    selected: boolean
    onPress: () => void
}

export const PaymentMethodCard = ({ method, selected, onPress }: PaymentMethodCardProps) => {

    return (
        <Pressable style={[styles.container, selected && styles.selected]} onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: selected }}>
            <View style={styles.details}>
                <Text style={styles.cardNumber}>{method.card_type} •••• {method.last_four_digits}</Text>
                <Text style={styles.description}>{method.cardholder_name}</Text>
                <Text style={styles.description}>Expires {String(method.expiry_month).padStart(2, "0")}/{method.expiry_year}</Text>
                {method.is_default && <Text style={styles.defaultText}>Default card</Text>}
            </View>
            <View style={[styles.radio, selected && styles.selectedRadio]}>
                {selected && <View style={styles.radioDot} />}
            </View>
        </Pressable>
    )
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#1D1D1D",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        padding: 16,
        gap: 14
    },
    selected: {
        borderColor: Colors.primary,
        backgroundColor: "#292520"
    },
    pressed: {
        opacity: 0.8
    },
    iconContainer: {
        width: 42,
        height: 42,
        alignItems: "center",
        justifyContent: "center"
    },
    details: {
        flex: 1,
        minWidth: 0,
        gap: 4
    },
    cardNumber: {
        fontFamily: Fonts.medium,
        fontSize: 14,
        color: Colors.text
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.textSecondary
    },
    defaultText: {
        fontFamily: Fonts.medium,
        fontSize: 11,
        color: Colors.primary
    },
    radio: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: Colors.textSecondary,
        alignItems: "center",
        justifyContent: "center"
    },
    selectedRadio: {
        borderColor: Colors.primary
    },
    radioDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: Colors.primary
    }
})
