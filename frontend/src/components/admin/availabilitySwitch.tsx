import { View, Text, Switch, StyleSheet } from "react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface AvailabilitySwitchProps {
    available: boolean
    onChange: (value: boolean) => void
    disabled?: boolean
}

export const AvailabilitySwitch = ({ available, onChange, disabled = false }: AvailabilitySwitchProps) => {

    return (
        <View style={[styles.container, disabled && styles.disabled]}>
            <Text style={[styles.label, !available && styles.unavailable]}>{available ? "Available" : "Unavailable"}</Text>
            <Switch value={available} onValueChange={onChange} disabled={disabled} accessibilityLabel="Availability" accessibilityState={{ checked: available, disabled }} trackColor={{ false: Colors.border, true: Colors.primary }} thumbColor={available ? Colors.secondary : Colors.white} />
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        minHeight: 48,
        gap: 12,
        backgroundColor: Colors.background,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        paddingHorizontal: 12
    },
    label: {
        flex: 1,
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.text
    },
    unavailable: {
        color: Colors.textSecondary
    },
    disabled: {
        opacity: 0.6
    }
})
