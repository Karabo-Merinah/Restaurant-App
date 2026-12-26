import { View, Text, Image, StyleSheet } from "react-native"
import { Category } from "@/types/category"
import { AdminActions } from "@/components/admin/adminActions"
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
            <Image source={{ uri: category.image_url }} style={styles.image} resizeMode="cover" />

            <View style={styles.content}>
                <Text style={styles.name}>{category.name}</Text>
                <Text style={styles.description}>{category.description}</Text>
                <View style={styles.actions}>
                    <AdminActions onEdit={onEdit} onDelete={onDelete} />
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
        height: 176,
        backgroundColor: Colors.border
    },
    content: {
        flex: 1,
        padding: 16,
        gap: 10
    },
    name: {
        fontFamily: Fonts.headingBold,
        fontSize: 21,
        color: Colors.primary
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        lineHeight: 20,
        color: Colors.textSecondary
    },
    actions: {
        marginTop: "auto",
        paddingTop: 8
    }
})
