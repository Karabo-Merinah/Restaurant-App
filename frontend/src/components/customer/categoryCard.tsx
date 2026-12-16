import { View, Text, Image, Pressable, StyleSheet } from "react-native"
import { Category } from "@/types/category"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface CategoryCardProps {
    category: Category
    onPress: () => void
}

export const CategoryCard = ({ category, onPress }: CategoryCardProps) => {
    return (
        <Pressable style={styles.container} onPress={onPress}>
            <Image source={{ uri: category.image_url }} style={styles.image} />
            <Text style={styles.name}>{category.name}</Text>
        </Pressable>
    )
}

const styles = StyleSheet.create({
    container: {
        alignItems: "center",
        gap: 10,
        width: 100
    },
    image: {
        width: 85,
        height: 85,
        borderRadius: 45,
        backgroundColor: Colors.border
    },
    name: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.text,
        textAlign: "center"
    }
})