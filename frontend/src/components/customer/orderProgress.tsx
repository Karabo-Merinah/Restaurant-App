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

    if (currentStep === -1) {
        return <Text style={styles.label}>Order progress is unavailable.</Text>
    }

    return (
        <View style={styles.container}>
            {steps.map((step, index) => {

                const completed = index < currentStep || status === "delivered"
                const current = index === currentStep && !completed

                return (
                    <View key={step.status}>
                        <View style={styles.row} accessible accessibilityLabel={`${step.label}, ${completed ? "Completed" : current ? "Current step" : "Upcoming"}`}>
                            <View style={[styles.circle, completed && styles.completedCircle, current && styles.currentCircle]}>
                                {completed && <Check size={15} color={Colors.secondary} />}
                                {current && <View style={styles.dot} />}
                            </View>
                            <Text style={[styles.label, (completed || current) && styles.activeLabel, current && styles.currentLabel]}>{step.label}</Text>
                            {current && <Text style={styles.current}>Current</Text>}
                        </View>
                        {index < steps.length - 1 && <View style={[styles.line, index < currentStep && styles.activeLine]} />}
                    </View>
                )
            })}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        paddingVertical: 6
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12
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
    completedCircle: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary
    },
    currentCircle: {
        borderWidth: 2,
        borderColor: Colors.primary
    },
    dot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: Colors.primary
    },
    label: {
        flex: 1,
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary,
        lineHeight: 20
    },
    activeLabel: {
        color: Colors.text
    },
    currentLabel: {
        fontFamily: Fonts.medium,
        color: Colors.primary
    },
    current: {
        fontFamily: Fonts.medium,
        fontSize: 11,
        color: Colors.primary
    },
    line: {
        width: 2,
        height: 24,
        backgroundColor: Colors.border,
        marginLeft: 13
    },
    activeLine: {
        backgroundColor: Colors.primary
    },
    cancelled: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        lineHeight: 20,
        color: Colors.error
    }
})
