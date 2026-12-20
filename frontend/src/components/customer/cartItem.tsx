import { View, Text, Image, Pressable, StyleSheet } from "react-native"
import { Pencil, Trash2 } from "lucide-react-native"
import { CartItem as CartItemType } from "@/types/cart"
import { QuantitySelector } from "@/components/customer/quantitySelector"
import { calculateItemTotal } from "@/utils/cartUtils"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface CartItemProps {
    item: CartItemType
    onIncrease: () => void
    onDecrease: () => void
    onRemove: () => void
    onEdit: () => void
}

export const CartItem = ({ item, onIncrease, onDecrease, onRemove, onEdit }: CartItemProps) => {

    const total = calculateItemTotal(item)

    return (
        <View style={styles.container}>
            <View style={styles.details}>
                <Image source={{ uri: item.image_url }} style={styles.image} resizeMode="cover" />
                <View style={styles.information}>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={styles.price}>R{Number(item.price).toFixed(2)}</Text>
                    {item.sides.length > 0 && <Text style={styles.description}>Sides: {item.sides.map(side => side.name).join(", ")}</Text>}
                    {item.extras.length > 0 && <Text style={styles.description}>Extras: {item.extras.map(extra => extra.name).join(", ")}</Text>}
                    {item.special_instructions !== "" && <Text style={styles.description}>Note: {item.special_instructions}</Text>}

                    <View style={styles.actions}>
                        <Pressable style={styles.action} onPress={onEdit} accessibilityRole="button" accessibilityLabel={`Edit ${item.name}`}>
                            <Pencil size={15} color={Colors.primary} />
                            <Text style={styles.editText}>Edit</Text>
                        </Pressable>
                        <Pressable style={styles.action} onPress={onRemove} accessibilityRole="button" accessibilityLabel={`Remove ${item.name}`}>
                            <Trash2 size={15} color={Colors.error} />
                            <Text style={styles.removeText}>Remove</Text>
                        </Pressable>
                    </View>
                </View>
            </View>
            <View style={styles.footer}>
                <QuantitySelector quantity={item.quantity} onIncrease={onIncrease} onDecrease={onDecrease} />
                <Text style={styles.total}>R{total.toFixed(2)}</Text>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: "#1D1D1D",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        padding: 14,
        gap: 12
    },
    details: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 14
    },
    image: {
        width: 90,
        height: 90,
        borderRadius: 6,
        backgroundColor: Colors.border
    },
    information: {
        flex: 1,
        minWidth: 0,
        gap: 5
    },
    name: {
        fontFamily: Fonts.headingBold,
        fontSize: 19,
        lineHeight: 25,
        color: Colors.primary
    },
    price: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.text
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        lineHeight: 19,
        color: Colors.textSecondary
    },
    actions: {
        flexDirection: "row",
        flexWrap: "wrap",
        columnGap: 16,
        rowGap: 0
    },
    action: {
        flexDirection: "row",
        alignItems: "center",
        minHeight: 44,
        gap: 6
    },
    editText: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.primary
    },
    removeText: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.error
    },
    footer: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        paddingTop: 12,
        gap: 12
    },
    total: {
        fontFamily: Fonts.semiBold,
        fontSize: 20,
        color: Colors.primary
    }
})
