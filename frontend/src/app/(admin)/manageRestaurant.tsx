import { View, Text, Pressable, StyleSheet } from "react-native"
import { Pencil, Trash2 } from "lucide-react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface AdminActionsProps {
    onEdit: () => void
    onDelete: () => void
    disabled?: boolean
}

export const AdminActions = ({ onEdit, onDelete, disabled = false }: AdminActionsProps) => {

    return (
        <View style={styles.container}>
            <Pressable style={({ pressed }) => [styles.action, disabled && styles.disabled, pressed && styles.pressed]} onPress={onEdit} disabled={disabled} accessibilityRole="button">
                <Pencil size={16} color={Colors.primary} />
                <Text style={styles.edit}>Edit</Text>
            </Pressable>
            <Pressable style={({ pressed }) => [styles.action, disabled && styles.disabled, pressed && styles.pressed]} onPress={onDelete} disabled={disabled} accessibilityRole="button">
                <Trash2 size={16} color={Colors.error} />
                <Text style={styles.delete}>Delete</Text>
            </Pressable>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        paddingTop: 6,
        gap: 8
    },
    action: {
        flexDirection: "row",
        alignItems: "center",
        minHeight: 44,
        gap: 6
    },
    pressed: {
        opacity: 0.7
    },
    disabled: {
        opacity: 0.5
    },
    edit: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.primary
    },
    delete: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.error
    }
})
