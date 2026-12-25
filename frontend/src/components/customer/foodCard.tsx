import { View, Text, Image, Pressable, StyleSheet } from "react-native"
import { ChevronRight } from "lucide-react-native"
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
                <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
                <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
                <View style={styles.footer}>
                    <Text style={styles.price}>R{Number(item.price).toFixed(2)}</Text>
                    <ChevronRight size={20} color={Colors.primary} strokeWidth={1.5} />
                </View>
            </View>
        </Pressable>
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
    pressed: {
        opacity: 0.8
    },
    image: {
        width: "100%",
        aspectRatio: 1.35,
        backgroundColor: Colors.border
    },
    details: {
        flex: 1,
        padding: 12,
        gap: 6
    },
    name: {
        fontFamily: Fonts.heading,
        fontSize: 17,
        lineHeight: 23,
        minHeight: 46,
        color: Colors.primary
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        lineHeight: 18,
        color: Colors.textSecondary,
        minHeight: 36
    },
    footer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingTop: 8,
        marginTop: "auto",
        gap: 4
    },
    price: {
        fontFamily: Fonts.semiBold,
        fontSize: 15,
        color: Colors.primary
    }
})
