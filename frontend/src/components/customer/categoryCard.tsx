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
        <Pressable style={({ pressed }) => [styles.container, pressed && styles.pressed]} onPress={onPress} accessibilityRole="button" accessibilityLabel={category.name}>
            <Image source={{ uri: category.image_url }} style={styles.image} resizeMode="cover" />
            <View style={styles.details}>
                <Text style={styles.name} numberOfLines={2}>{category.name}</Text>
            </View>
        </Pressable>
    )
}

const styles = StyleSheet.create({
    container: {
        width: 148,
        backgroundColor: "#1D1D1D",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        overflow: "hidden"
    },
    pressed: {
        opacity: 0.8
    },
    image: {
        width: "100%",
        height: 100,
        backgroundColor: Colors.border
    },
    details: {
        paddingHorizontal: 12,
        paddingVertical: 10,
        minHeight: 48,
        justifyContent: "center"
    },
    name: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.text
    }
})
