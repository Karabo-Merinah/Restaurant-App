import { View, Text, StyleSheet } from "react-native"
import { Check } from "lucide-react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface CheckoutStepperProps {
    currentStep: 0 | 1 | 2 | 3
}

const steps = ["Cart", "Shipping", "Payment", "Confirmation"]

export const CheckoutStepper = ({ currentStep }: CheckoutStepperProps) => {
    return (
        <View style={styles.container} accessibilityRole="progressbar">
            {steps.map((label, index) => {
                const completed = index < currentStep
                const active = index === currentStep

                return (
                    <View key={label} style={styles.stepWrapper}>
                        <View style={styles.stepRow}>
                            <View style={[styles.circle, completed && styles.completedCircle, active && styles.activeCircle]}>
                                {completed ? (
                                    <Check size={14} color={Colors.secondary} />
                                ) : (
                                    <Text style={[styles.number, active && styles.activeNumber]}>{index + 1}</Text>
                                )}
                            </View>
                            <Text style={[styles.label, (completed || active) && styles.activeLabel]}>{label}</Text>
                        </View>
                        {index < steps.length - 1 && (
                            <View style={[styles.line, index < currentStep && styles.completedLine]} />
                        )}
                    </View>
                )
            })}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "flex-start",
        width: "100%",
        paddingVertical: 8
    },
    stepWrapper: {
        flex: 1,
        flexDirection: "row",
        alignItems: "flex-start"
    },
    stepRow: {
        alignItems: "center",
        gap: 8,
        minWidth: 66
    },
    circle: {
        width: 30,
        height: 30,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: Colors.border,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Colors.surface
    },
    completedCircle: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary
    },
    activeCircle: {
        borderColor: Colors.primary
    },
    number: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.textSecondary
    },
    activeNumber: {
        color: Colors.primary
    },
    label: {
        fontFamily: Fonts.regular,
        fontSize: 11,
        color: Colors.textSecondary,
        textAlign: "center"
    },
    activeLabel: {
        color: Colors.primary,
        fontFamily: Fonts.medium
    },
    line: {
        flex: 1,
        height: 1,
        backgroundColor: Colors.border,
        marginTop: 15,
        marginHorizontal: 6
    },
    completedLine: {
        backgroundColor: Colors.primary
    }
})
