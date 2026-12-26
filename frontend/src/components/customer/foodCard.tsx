import { View, Text, Image, Pressable, StyleSheet } from "react-native"
import { MenuItem } from "@/types/menuItem"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface FoodCardProps {
    item: MenuItem
    onPress: () => void
}

export const FoodCard = ({ item, onPress }: FoodCardProps) => {

    return (
        <Pressable style={({ pressed }) => [styles.container, pressed && styles.pressed]} onPress={onPress} accessibilityRole="button" accessibilityLabel={`${item.name}, R${Number(item.price).toFixed(2)}`}>
            <Image source={{ uri: item.image_url }} style={styles.image} resizeMode="cover" />
            <View style={styles.details}>
                <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
                <Text style={styles.price}>R{Number(item.price).toFixed(2)}</Text>
            </View>
        </Pressable>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        overflow: "hidden"
    },
    pressed: {
        opacity: 0.8
    },
    image: {
        width: "100%",
        height: 170,
        backgroundColor: Colors.border
    },
    details: {
        padding: 14,
        gap: 8,
        flex: 1
    },
    name: {
        fontFamily: Fonts.heading,
        fontSize: 18,
        color: Colors.primary
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        lineHeight: 18,
        color: Colors.textSecondary,
        minHeight: 36
    },
    price: {
        fontFamily: Fonts.semiBold,
        fontSize: 16,
        color: Colors.primary,
        marginTop: "auto"
    }
})
