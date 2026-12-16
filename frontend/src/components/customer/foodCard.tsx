import { View, Text, Image, Pressable, StyleSheet } from "react-native"
import { ArrowUpRight } from "lucide-react-native"
import { MenuItem } from "@/types/menuItem"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface FoodCardProps {
    item: MenuItem
    onPress: () => void
}

export const FoodCard = ({ item, onPress }: FoodCardProps) => {
    return (
        <Pressable style={styles.container} onPress={onPress}>
            <Image source={{ uri: item.image_url }} style={styles.image} />
            <View style={styles.details}>
                <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
                <View style={styles.footer}>
                    <Text style={styles.price}>R{Number(item.price).toFixed(2)}</Text>
                    <View style={styles.button}>
                        <ArrowUpRight size={20} color={Colors.secondary} />
                    </View>
                </View>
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
    image: {
        width: "100%",
        height: 170,
        backgroundColor: Colors.border
    },
    details: {
        padding: 14,
        gap: 8
    },
    name: {
        fontFamily: Fonts.heading,
        fontSize: 18,
        color: Colors.primary
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.textSecondary,
        minHeight: 36
    },
    footer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 8
    },
    price: {
        fontFamily: Fonts.semiBold,
        fontSize: 16,
        color: Colors.primary
    },
    button: {
        backgroundColor: Colors.primary,
        width: 34,
        height: 34,
        borderRadius: 4,
        alignItems: "center",
        justifyContent: "center"
    }
})