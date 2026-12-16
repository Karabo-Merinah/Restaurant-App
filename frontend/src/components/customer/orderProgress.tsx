import { View, Text, StyleSheet } from "react-native"
import { Check } from "lucide-react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface OrderProgressProps {
    status: string
}

const steps = [
    { status: "pending", label: "Order Placed" },
    { status: "confirmed", label: "Order Confirmed" },
    { status: "preparing", label: "Preparing Your Meal" },
    { status: "out_for_delivery", label: "Out for Delivery" },
    { status: "delivered", label: "Delivered" }
]

export const OrderProgress = ({ status }: OrderProgressProps) => {

    const currentStep = steps.findIndex(step => step.status === status)

    if (status === "cancelled") {
        return <Text style={styles.cancelled}>This order has been cancelled.</Text>
    }

    return (
        <View style={styles.container}>
            {steps.map((step, index) => (
                <View key={step.status}>
                    <View style={styles.row}>
                        <View style={[styles.circle, index <= currentStep && styles.activeCircle]}>
                            {index <= currentStep && (
                                <Check size={15} color={Colors.secondary} />
                            )}

                        </View>
                        <Text style={[styles.label, index <= currentStep && styles.activeLabel]}>{step.label}</Text>
                        {index === currentStep && (
                            <Text style={styles.current}>Current</Text>
                        )}
                    </View>
                    {index < steps.length - 1 && (
                        <View style={[styles.line, index < currentStep && styles.activeLine]} />
                    )}
                </View>

            ))}

        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        paddingVertical: 8
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        gap: 14
    },
    circle: {
        width: 28,
        height: 28,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: Colors.border,
        alignItems: "center",
        justifyContent: "center"
    },
    activeCircle: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary
    },
    label: {
        flex: 1,
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary
    },
    activeLabel: {
        color: Colors.primary
    },
    current: {
        fontFamily: Fonts.medium,
        fontSize: 11,
        color: Colors.primary
    },
    line: {
        width: 1,
        height: 28,
        backgroundColor: Colors.border,
        marginLeft: 13
    },
    activeLine: {
        backgroundColor: Colors.primary
    },
    cancelled: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.error
    }
})