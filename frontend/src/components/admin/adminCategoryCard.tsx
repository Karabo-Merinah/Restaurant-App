import { View, Text, Image, Pressable, StyleSheet } from "react-native"
import { Pencil, Trash2 } from "lucide-react-native"
import { Category } from "@/types/category"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface AdminCategoryCardProps {
    category: Category
    onEdit: () => void
    onDelete: () => void
}

export const AdminCategoryCard = ({ category, onEdit, onDelete }: AdminCategoryCardProps) => {

    return (
        <View style={styles.container}>

            <Image source={{ uri: category.image_url }} style={styles.image} />

            <View style={styles.content}>

                <Text style={styles.name}>{category.name}</Text>

                <Text style={styles.description}>{category.description}</Text>

                <View style={styles.actions}>

                    <Pressable style={styles.action} onPress={onEdit}>
                        <Pencil size={18} color={Colors.primary} />
                        <Text style={styles.editText}>Edit</Text>
                    </Pressable>

                    <Pressable style={styles.action} onPress={onDelete}>
                        <Trash2 size={18} color={Colors.error} />
                        <Text style={styles.deleteText}>Delete</Text>
                    </Pressable>

                </View>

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
        height: 180,
        backgroundColor: Colors.border
    },
    content: {
        padding: 18,
        gap: 12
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
    actions: {
        flexDirection: "row",
        justifyContent: "space-between",
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        paddingTop: 14,
        marginTop: 8
    },
    action: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8
    },
    editText: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.primary
    },
    deleteText: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.error
    }
})