import { View, Text, Image, ScrollView, StyleSheet, TextInput, Pressable, useWindowDimensions } from "react-native"
import { useState, useEffect } from "react"
import { useLocalSearchParams, useRouter } from "expo-router"
import { ArrowLeft } from "lucide-react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"
import { Button } from "@/components/button"
import { QuantitySelector } from "@/components/customer/quantitySelector"
import { OptionSelector } from "@/components/customer/optionSelector"
import { MenuItem } from "@/types/menuItem"
import { MenuOption } from "@/types/menuOption"
import { getMenuItemById } from "@/services/menuService"
import { getMenuItemSides, getMenuItemExtras } from "@/services/menuOptionService"
import { getErrorMessage } from "@/utils/errorHandler"
import { useDispatch } from "react-redux"
import { addItem } from "@/features/cartSlice"
import { CartItem } from "@/types/cart"

export default function FoodDetails() {

    const router = useRouter()
    const { id } = useLocalSearchParams()
    const { width } = useWindowDimensions()
    const dispatch = useDispatch()
    const [item, setItem] = useState<MenuItem | null>(null)
    const [sides, setSides] = useState<MenuOption[]>([])
    const [extras, setExtras] = useState<MenuOption[]>([])
    const [selectedSides, setSelectedSides] = useState<number[]>([])
    const [selectedExtras, setSelectedExtras] = useState<number[]>([])
    const [quantity, setQuantity] = useState(1)
    const [instructions, setInstructions] = useState("")
    const [error, setError] = useState("")
    const [sideError, setSideError] = useState("")

    const isDesktop = width >= 1000

    // get food details, sides and extras
    const loadData = async () => {
        try {
            setError("")

            const itemResponse = await getMenuItemById(Number(id))
            const sidesResponse = await getMenuItemSides(Number(id))
            const extrasResponse = await getMenuItemExtras(Number(id))

            setItem(itemResponse.menu_item)
            setSides(sidesResponse.sides)
            setExtras(extrasResponse.extras)

        } catch (error) {
            setError(getErrorMessage(error))
        }
    }

    useEffect(() => {
        if (id) {
            setItem(null)
            setSelectedSides([])
            setSelectedExtras([])
            setQuantity(1)
            setInstructions("")
            setSideError("")
            loadData()
        }
    }, [id])

    // select or remove a side
    const toggleSide = (sideId: number) => {

        setSideError("")

        if (selectedSides.includes(sideId)) {
            setSelectedSides(selectedSides.filter(id => id !== sideId))
        } else {
            if (selectedSides.length >= 2) {
                setSideError("You can only select up to two sides.")
                return
            }

            setSelectedSides([...selectedSides, sideId])
        }
    }

    // select or remove an extra
    const toggleExtra = (extraId: number) => {
        if (selectedExtras.includes(extraId)) {
            setSelectedExtras(selectedExtras.filter(id => id !== extraId))
        } else {
            setSelectedExtras([...selectedExtras, extraId])
        }
    }

    // calculate the price of selected extras
    const extrasTotal = extras
        .filter(extra => selectedExtras.includes(extra.id))
        .reduce((total, extra) => total + Number(extra.price), 0)

    // calculate the total price
    const totalPrice = (Number(item?.price || 0) + extrasTotal) * quantity

    // prepare the selected food item for the cart and add the customized food item to the cart
    const addToCart = () => {

        if (!item || !item.is_available) return

        const cartItem: CartItem = {
            id: Date.now().toString(),
            menu_item_id: item.id,
            name: item.name,
            image_url: item.image_url,
            price: Number(item.price),
            quantity: quantity,
            sides: sides.filter(side => selectedSides.includes(side.id)),
            extras: extras.filter(extra => selectedExtras.includes(extra.id)),
            special_instructions: instructions.trim()
        }

        dispatch(addItem(cartItem))

        router.push("/cart")
    }

    if (!item) {
        return (
            <View style={styles.center}>
                <Text style={styles.description}>{error || "Loading food details..."}</Text>
            </View>
        )
    }

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <View style={styles.content}>
                <Pressable style={styles.backButton} onPress={() => router.canGoBack() ? router.back() : router.replace("/menu")}>
                    <ArrowLeft size={22} color={Colors.primary} />
                    <Text style={styles.backText}>Back</Text>
                </Pressable>
                <View style={[styles.foodContent, isDesktop && styles.desktopFoodContent]}>
                    <View style={styles.imageContainer}>
                        <Image source={{ uri: item.image_url }} style={[styles.image, isDesktop && styles.desktopImage]} resizeMode="cover" />
                    </View>

                    <View style={styles.details}>

                        {/* food information */}
                        <View style={styles.section}>
                            <Text style={styles.category}>{item.category_name}</Text>
                            <Text style={styles.heading}>{item.name}</Text>
                            <Text style={styles.description}>{item.description}</Text>
                            <Text style={styles.price}>R{Number(item.price).toFixed(2)}</Text>
                        </View>

                        {/* sides */}
                        {sides.length > 0 && (
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Choose Your Sides</Text>
                                <Text style={styles.description}>Select up to 2 complimentary sides.</Text>
                                {sides.map(side => (
                                    <OptionSelector key={side.id} name={side.name} price={0} selected={selectedSides.includes(side.id)} onPress={() => toggleSide(side.id)} />
                                ))}
                                {sideError && <Text style={styles.error}>{sideError}</Text>}

                            </View>
                        )}

                        {/* extras */}
                        {extras.length > 0 && (
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Add Extras</Text>
                                <Text style={styles.description}>Customize your meal with additional options.</Text>
                                {extras.map(extra => (
                                    <OptionSelector key={extra.id} name={extra.name} price={Number(extra.price)} selected={selectedExtras.includes(extra.id)} onPress={() => toggleExtra(extra.id)} />
                                ))}

                            </View>
                        )}

                        {/* special instructions */}
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Special Instructions</Text>
                            <Text style={styles.description}>Let us know how you would like your meal prepared.</Text>
                            <TextInput style={styles.instructions} placeholder="e.g. No onions, sauce on the side..." placeholderTextColor={Colors.textSecondary} value={instructions} onChangeText={setInstructions} multiline />

                        </View>

                        {/* quantity */}
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Quantity</Text>
                            <QuantitySelector quantity={quantity} onIncrease={() => setQuantity(quantity + 1)} onDecrease={() => setQuantity(Math.max(1, quantity - 1))} />

                        </View>

                        {/* total and add to cart */}
                        <View style={styles.checkout}>
                            <View style={styles.totalRow}>
                                <Text style={styles.sectionTitle}>Total</Text>
                                <Text style={styles.price}>R{totalPrice.toFixed(2)}</Text>
                            </View>
                            <Button title={item.is_available ? "Add to Cart" : "Unavailable"} onPress={addToCart} disabled={!item.is_available} />
                        </View>
                    </View>
                </View>
            </View>
        </ScrollView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background
    },
    content: {
        width: "100%",
        maxWidth: 1440,
        alignSelf: "center",
        padding: 24,
        gap: 24
    },
    backButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        alignSelf: "flex-start"
    },
    backText: {
        fontFamily: Fonts.medium,
        fontSize: 14,
        color: Colors.primary
    },
    foodContent: {
        gap: 24
    },
    desktopFoodContent: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 40
    },
    imageContainer: {
        flex: 1
    },
    image: {
        width: "100%",
        height: 280,
        borderRadius: 6,
        backgroundColor: Colors.border
    },
    desktopImage: {
        height: 500
    },
    details: {
        flex: 1,
        gap: 28
    },
    section: {
        gap: 12
    },
    category: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.textSecondary,
        textTransform: "uppercase",
        letterSpacing: 2
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 34,
        color: Colors.primary
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary,
        lineHeight: 22
    },
    price: {
        fontFamily: Fonts.semiBold,
        fontSize: 23,
        color: Colors.primary
    },
    sectionTitle: {
        fontFamily: Fonts.headingBold,
        fontSize: 21,
        color: Colors.primary
    },
    instructions: {
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 4,
        padding: 14,
        minHeight: 100,
        textAlignVertical: "top",
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.text
    },
    checkout: {
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        paddingTop: 20,
        gap: 18
    },
    totalRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center"
    },
    error: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.error
    }
})