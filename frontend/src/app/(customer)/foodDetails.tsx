import { View, Text, Image, ScrollView, StyleSheet, TextInput, Pressable, useWindowDimensions } from "react-native"
import { useState, useEffect } from "react"
import { useLocalSearchParams, useRouter } from "expo-router"
import { ArrowLeft, Utensils } from "lucide-react-native"
import { useDispatch, useSelector } from "react-redux"
import { RootState } from "@/store/store"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"
import { Button } from "@/components/button"
import { EmptyState } from "@/components/emptyState"
import { LoadingState } from "@/components/loadingState"
import { QuantitySelector } from "@/components/customer/quantitySelector"
import { OptionSelector } from "@/components/customer/optionSelector"
import { MenuItem } from "@/types/menuItem"
import { MenuOption } from "@/types/menuOption"
import { CartItem } from "@/types/cart"
import { getMenuItemById } from "@/services/menuService"
import { getMenuItemSides, getMenuItemExtras } from "@/services/menuOptionService"
import { getErrorMessage } from "@/utils/errorHandler"
import { addItem, updateItem } from "@/features/cartSlice"

export default function FoodDetails() {

    const router = useRouter()
    const { id, cartItemId } = useLocalSearchParams()
    const { width } = useWindowDimensions()
    const dispatch = useDispatch()

    const cartItems = useSelector((state: RootState) => state.cart.items)
    const editingItem = cartItems.find(item => item.id === cartItemId)

    const [item, setItem] = useState<MenuItem | null>(null)
    const [sides, setSides] = useState<MenuOption[]>([])
    const [extras, setExtras] = useState<MenuOption[]>([])
    const [selectedSides, setSelectedSides] = useState<number[]>([])
    const [selectedExtras, setSelectedExtras] = useState<number[]>([])
    const [quantity, setQuantity] = useState(1)
    const [instructions, setInstructions] = useState("")
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [sideError, setSideError] = useState("")

    const isDesktop = width >= 1000

    // get food details, sides and extras
    const loadData = async () => {
        try {
            setLoading(true)
            setError("")

            if (!id) {
                setError("Meal not found.")
                return
            }

            const itemResponse = await getMenuItemById(Number(id))
            const sidesResponse = await getMenuItemSides(Number(id))
            const extrasResponse = await getMenuItemExtras(Number(id))

            setItem(itemResponse.menu_item)
            setSides(sidesResponse)
            setExtras(extrasResponse)

            // restore available options when editing a cart item
            if (editingItem) {
                setSelectedSides(sidesResponse.filter((side: MenuOption) => editingItem.sides.some(savedSide => savedSide.id === side.id)).map((side: MenuOption) => side.id))
                setSelectedExtras(extrasResponse.filter((extra: MenuOption) => editingItem.extras.some(savedExtra => savedExtra.id === extra.id)).map((extra: MenuOption) => extra.id))
            }

        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    // reset or restore the selected food options
    useEffect(() => {
        setItem(null)
        setSelectedSides([])
        setSelectedExtras([])
        setQuantity(editingItem?.quantity || 1)
        setInstructions(editingItem?.special_instructions || "")
        setSideError("")

        loadData()
    }, [id, cartItemId])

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
    const extrasTotal = extras.filter(extra => selectedExtras.includes(extra.id)).reduce((total, extra) => total + Number(extra.price), 0)

    // calculate the total price
    const totalPrice = (Number(item?.price || 0) + extrasTotal) * quantity

    // add a new cart item or update an existing one
    const addToCart = () => {

        if (!item || !item.is_available) return

        const cartItem: CartItem = {
            id: editingItem ? editingItem.id : Date.now().toString(),
            menu_item_id: item.id,
            name: item.name,
            image_url: item.image_url,
            price: Number(item.price),
            quantity: quantity,
            sides: sides.filter(side => selectedSides.includes(side.id)),
            extras: extras.filter(extra => selectedExtras.includes(extra.id)),
            special_instructions: instructions.trim()
        }

        if (editingItem) {
            dispatch(updateItem(cartItem))
        } else {
            dispatch(addItem(cartItem))
        }

        router.replace("/cart")
    }

    // loading state
    if (loading) {
        return (
            <View style={styles.center}>
                <LoadingState message="Loading food details..." />
            </View>
        )
    }

    // error or missing meal
    if (error || !item) {
        return (
            <View style={styles.center}>
                <EmptyState icon={<Utensils size={42} color={Colors.primary} />} title="Unable to Load Meal" description={error || "The selected meal could not be found."} buttonTitle="Back to Menu" onPress={() => router.replace("/menu")} />
            </View>
        )
    }

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <View style={[styles.content, isDesktop && styles.desktopContent]}>

                <Pressable accessibilityRole="button" accessibilityLabel="Go back" style={styles.backButton} onPress={() => router.canGoBack() ? router.back() : router.replace("/menu")}>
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
                            <Text style={[styles.heading, isDesktop && styles.desktopHeading]}>{item.name}</Text>
                            <Text style={styles.description}>{item.description}</Text>
                            <Text style={styles.price}>R{Number(item.price).toFixed(2)}</Text>
                        </View>

                        {/* sides */}
                        {sides.length > 0 && (
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Choose your sides</Text>
                                <View style={styles.sectionHeader}>
                                    <Text style={styles.description}>Choose up to 2 included sides.</Text>
                                    <Text style={styles.selectionCount}>{selectedSides.length}/2</Text>
                                </View>

                                {sides.map(side => (
                                    <OptionSelector key={side.id} name={side.name} price={0} selected={selectedSides.includes(side.id)} onPress={() => toggleSide(side.id)} />
                                ))}

                                {sideError !== "" && <Text style={styles.error}>{sideError}</Text>}
                            </View>
                        )}

                        {/* extras */}
                        {extras.length > 0 && (
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Add extras</Text>
                                <Text style={styles.description}>Optional additions to your meal.</Text>

                                {extras.map(extra => (
                                    <OptionSelector key={extra.id} name={extra.name} price={Number(extra.price)} selected={selectedExtras.includes(extra.id)} onPress={() => toggleExtra(extra.id)} />
                                ))}
                            </View>
                        )}

                        {/* special instructions */}
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Special instructions</Text>
                            <Text style={styles.description}>Optional</Text>
                            <TextInput style={styles.instructions} accessibilityLabel="Special instructions" placeholder="e.g. No onions, sauce on the side..." placeholderTextColor={Colors.textSecondary} value={instructions} onChangeText={setInstructions} multiline />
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

                            <Button title={!item.is_available ? "Unavailable" : editingItem ? "Update Cart" : "Add to Cart"} onPress={addToCart} disabled={!item.is_available} />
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
        padding: 16,
        gap: 24
    },
    desktopContent: {
        paddingHorizontal: 48,
        paddingVertical: 32
    },
    backButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        alignSelf: "flex-start",
        minHeight: 44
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
        borderRadius: 10,
        backgroundColor: Colors.border
    },
    desktopImage: {
        height: 480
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
        fontSize: 30,
        color: Colors.primary
    },
    desktopHeading: {
        fontSize: 40
    },
    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 8
    },
    selectionCount: {
        fontFamily: Fonts.medium,
        fontSize: 12,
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
        borderRadius: 8,
        backgroundColor: "#1D1D1D",
        padding: 14,
        minHeight: 100,
        textAlignVertical: "top",
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.text
    },
    checkout: {
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: "#1D1D1D",
        borderRadius: 8,
        padding: 18,
        gap: 18
    },
    totalRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },
    center: {
        flex: 1,
        backgroundColor: Colors.background,
        justifyContent: "center",
        alignItems: "center",
        padding: 24
    },
    error: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.error
    }
})