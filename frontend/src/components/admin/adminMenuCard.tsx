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
            <Image source={{ uri: item.image_url }} style={styles.image} resizeMode="cover" />
            <View style={styles.content}>
                <View style={styles.details}>
                    <Text style={styles.category}>{item.category_name}</Text>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
                    <Text style={styles.price}>R{Number(item.price).toFixed(2)}</Text>
                </View>
                <View style={styles.controls}>
                    <AvailabilitySwitch available={item.is_available} onChange={onAvailabilityChange} disabled={disabled} />
                    <Button title="Manage Sides & Extras" outlined onPress={onManageOptions} disabled={disabled} />
                    <AdminActions onEdit={onEdit} onDelete={onDelete} disabled={disabled} />
                </View>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#1D1D1D",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        overflow: "hidden"
    },
    image: {
        width: "100%",
        height: 184,
        backgroundColor: Colors.border
    },
    content: {
        flex: 1,
        padding: 16,
        gap: 14
    },
    details: {
        gap: 6
    },
    category: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.textSecondary
    },
    name: {
        fontFamily: Fonts.headingBold,
        fontSize: 20,
        color: Colors.primary
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        lineHeight: 19,
        color: Colors.textSecondary
    },
    price: {
        fontFamily: Fonts.semiBold,
        fontSize: 18,
        color: Colors.primary
    },
    controls: {
        marginTop: "auto",
        gap: 12
    }
})
