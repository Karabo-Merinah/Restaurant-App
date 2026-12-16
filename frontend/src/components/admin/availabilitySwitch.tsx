import { View, Text, Switch, StyleSheet } from "react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface AvailabilitySwitchProps {
    available: boolean
    onChange: (value: boolean) => void
    disabled?: boolean
}

export const AvailabilitySwitch = ({ available, onChange, disabled }: AvailabilitySwitchProps) => {

    return (
        <View style={styles.container}>
            <Text style={styles.label}>
                {available ? "Available" : "Unavailable"}
            </Text>
            <Switch value={available} onValueChange={onChange} disabled={disabled} trackColor={{ false: Colors.border, true: Colors.primary }} thumbColor={Colors.white} />
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12
    },
    label: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.text
    }
})