import { View, Text, ScrollView, Pressable, StyleSheet, useWindowDimensions } from "react-native"
import { useRouter } from "expo-router"
import { useSelector, useDispatch } from "react-redux"
import { ArrowLeft, Trash2, ShoppingBag } from "lucide-react-native"
import { RootState } from "@/store/store"
import { increaseQuantity, decreaseQuantity, removeItem, clearCart } from "@/features/cartSlice"
import { calculateCartSubtotal, calculateCartCount } from "@/utils/cartUtils"
import { CartItem } from "@/components/customer/cartItem"
import { Button } from "@/components/button"
import { EmptyState } from "@/components/emptyState"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

export default function Cart() {

    const router = useRouter()
    const dispatch = useDispatch()
    const { width } = useWindowDimensions()
    const items = useSelector((state: RootState) => state.cart.items)
    const user = useSelector((state: RootState) => state.auth.user)
    const subtotal = calculateCartSubtotal(items)
    const itemCount = calculateCartCount(items)
    const isDesktop = width >= 1000

    // redirect the customer to checkout
    const checkout = () => {
        if (items.length === 0) return
        if (!user) {
            router.push({ pathname: "/login", params: { redirect: "checkout" } })
            return
        }
        router.push("/checkout")
    }

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <View style={styles.content}>
                <Pressable style={styles.backButton} onPress={() => router.push("/menu")}>
                    <ArrowLeft size={20} color={Colors.primary} />
                    <Text style={styles.link}>Continue Shopping</Text>
                </Pressable>
                <View style={styles.header}>
                    <Text style={styles.heading}>Your Cart</Text>
                    <Text style={styles.description}>Review your selected meals before placing your order.</Text>
                </View>
                {/* empty cart */}
                {items.length === 0 ? (
                    <EmptyState icon={<ShoppingBag size={42} color={Colors.primary} />} title="Your Cart Is Empty"
                        description="Discover our menu and add your favourite meals."
                        buttonTitle="Explore Menu"
                        onPress={() => router.push("/menu")}
                    />
                ) : (
                    <View style={[styles.layout, isDesktop && styles.desktopLayout]}>
                        {/* selected cart items */}
                        <View style={styles.itemsSection}>
                            <View style={styles.row}>
                                <Text style={styles.sectionTitle}>Selected Items ({itemCount})</Text>
                                <Pressable style={styles.clearButton} onPress={() => dispatch(clearCart())}>
                                    <Trash2 size={18} color={Colors.error} />
                                    <Text style={styles.clearText}>Clear Cart</Text>
                                </Pressable>
                            </View>

                            {items.map(item => (
                                <CartItem  key={item.id} item={item}
                                    onIncrease={() => dispatch(increaseQuantity(item.id))}
                                    onDecrease={() => dispatch(decreaseQuantity(item.id))}
                                    onRemove={() => dispatch(removeItem(item.id))}
                                    onEdit={() => router.push({ pathname: "/foodDetails", params: { id: item.menu_item_id, cartItemId: item.id } })}
                                />
                            ))}
                        </View>
                        {/* order summary */}
                        <View style={[styles.summary, isDesktop && styles.desktopSummary]}>
                            <Text style={styles.sectionTitle}>Order Summary</Text>
                            <View style={styles.divider} />
                            <View style={styles.row}>
                                <Text style={styles.description}>Items</Text>
                                <Text style={styles.value}>{itemCount}</Text>
                            </View>
                            <View style={styles.row}>
                                <Text style={styles.description}>Subtotal</Text>
                                <Text style={styles.value}>R{subtotal.toFixed(2)}</Text>
                            </View>
                            <View style={styles.row}>
                                <Text style={styles.description}>Delivery Fee</Text>
                                <Text style={styles.description}>Calculated at checkout</Text>
                            </View>
                            <View style={styles.divider} />
                            <View style={styles.row}>
                                <Text style={styles.sectionTitle}>Subtotal</Text>
                                <Text style={styles.total}>R{subtotal.toFixed(2)}</Text>
                            </View>
                            <Button title={user ? "Proceed to Checkout" : "Sign In to Checkout"} onPress={checkout} />
                            <Button title="Continue Shopping" outlined onPress={() => router.push("/menu")} />

                            {!user && (
                                <Text style={styles.notice}>Please sign in or create an account to place your order.</Text>
                            )}
                        </View>
                    </View>
                )}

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
    link: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.primary
    },
    header: {
        gap: 8
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 36,
        color: Colors.primary
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary
    },
    layout: {
        gap: 24
    },
    desktopLayout: {
        flexDirection: "row",
        alignItems: "flex-start"
    },
    itemsSection: {
        flex: 1,
        gap: 18
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10
    },
    sectionTitle: {
        fontFamily: Fonts.headingBold,
        fontSize: 22,
        color: Colors.primary
    },
    clearButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8
    },
    clearText: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.error
    },
    summary: {
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        padding: 20,
        gap: 20
    },
    desktopSummary: {
        width: 360
    },
    divider: {
        height: 1,
        backgroundColor: Colors.border
    },
    value: {
        fontFamily: Fonts.medium,
        fontSize: 14,
        color: Colors.text
    },
    total: {
        fontFamily: Fonts.semiBold,
        fontSize: 24,
        color: Colors.primary
    },
    notice: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.textSecondary,
        textAlign: "center"
    }
})