import { View, Text, StyleSheet } from "react-native"
import { MenuOption } from "@/types/menuOption"
import { AvailabilitySwitch } from "@/components/admin/availabilitySwitch"
import { AdminActions } from "@/components/admin/adminActions"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface AdminOptionCardProps {
    option: MenuOption
    onEdit: () => void
    onDelete: () => void
    onAvailabilityChange: (value: boolean) => void
    disabled?: boolean
}

export const AdminOptionCard = ({ option, onEdit, onDelete, onAvailabilityChange, disabled }: AdminOptionCardProps) => {

    return (
        <View style={styles.container}>
            <Text style={styles.name}>{option.name}</Text>
            <Text style={styles.price}>
                {Number(option.price) === 0 ? "Included" : `R${Number(option.price).toFixed(2)}`}
            </Text>
            <AvailabilitySwitch available={option.is_available} onChange={onAvailabilityChange} disabled={disabled} />
            <AdminActions onEdit={onEdit} onDelete={onDelete} disabled={disabled} />

        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        padding: 20,
        gap: 18
    },
    name: {
        fontFamily: Fonts.headingBold,
        fontSize: 22,
        color: Colors.primary
    },
    price: {
        fontFamily: Fonts.medium,
        fontSize: 15,
        color: Colors.text
    }
})