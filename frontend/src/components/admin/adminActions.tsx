import { View, Text, Pressable, StyleSheet } from "react-native"
import { Pencil, Trash2 } from "lucide-react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface AdminActionsProps {
    onEdit: () => void
    onDelete: () => void
    disabled?: boolean
}

export const AdminActions = ({ onEdit, onDelete, disabled }: AdminActionsProps) => {

    return (
        <View style={styles.container}>
            <Pressable style={styles.action} onPress={onEdit} disabled={disabled}>
                <Pencil size={18} color={Colors.primary} />
                <Text style={styles.edit}>Edit</Text>
            </Pressable>
            <Pressable style={styles.action} onPress={onDelete} disabled={disabled}>
                <Trash2 size={18} color={Colors.error} />
                <Text style={styles.delete}>Delete</Text>
            </Pressable>

        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        justifyContent: "space-between",
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        paddingTop: 14
    },
    action: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8
    },
    edit: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.primary
    },
    delete: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.error
    }
})