import { View, Text, Image, StyleSheet } from "react-native"
import { MenuItem } from "@/types/menuItem"
import { AvailabilitySwitch } from "@/components/admin/availabilitySwitch"
import { AdminActions } from "@/components/admin/adminActions"
import { Button } from "@/components/button"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface AdminMenuCardProps {
    item: MenuItem
    onEdit: () => void
    onDelete: () => void
    onManageOptions: () => void
    onAvailabilityChange: (value: boolean) => void
    disabled?: boolean
}

export const AdminMenuCard = ({ item, onEdit, onDelete, onManageOptions, onAvailabilityChange, disabled }: AdminMenuCardProps) => {

    return (
        <View style={styles.container}>
            <Image source={{ uri: item.image_url }} style={styles.image} />
            <View style={styles.content}>
                <Text style={styles.category}>{item.category_name}</Text>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
                <Text style={styles.price}>R{Number(item.price).toFixed(2)}</Text>
                <AvailabilitySwitch available={item.is_available} onChange={onAvailabilityChange} disabled={disabled} />
                <Button title="Manage Sides & Extras" outlined onPress={onManageOptions} disabled={disabled} />
                <AdminActions onEdit={onEdit} onDelete={onDelete} disabled={disabled} />
            </View>

        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        overflow: "hidden"
    },
    image: {
        width: "100%",
        height: 190,
        backgroundColor: Colors.border
    },
    content: {
        padding: 18,
        gap: 12
    },
    category: {
        fontFamily: Fonts.medium,
        fontSize: 11,
        color: Colors.textSecondary,
        textTransform: "uppercase"
    },
    name: {
        fontFamily: Fonts.headingBold,
        fontSize: 22,
        color: Colors.primary
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.textSecondary
    },
    price: {
        fontFamily: Fonts.semiBold,
        fontSize: 20,
        color: Colors.primary
    }
})