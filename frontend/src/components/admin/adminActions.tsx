import { View, Text, Pressable, StyleSheet } from "react-native"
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
            <Pressable style={[styles.action, disabled && styles.disabled]} onPress={onEdit} disabled={disabled} accessibilityRole="button">
                <Text style={styles.edit}>Edit</Text>
            </Pressable>

            <Pressable style={[styles.action, disabled && styles.disabled]} onPress={onDelete} disabled={disabled} accessibilityRole="button">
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
        paddingTop: 4
    },
    action: {
        minHeight: 44,
        justifyContent: "center"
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