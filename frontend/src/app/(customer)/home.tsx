import { View, Text, StyleSheet, ScrollView, Image, TextInput, Pressable, useWindowDimensions } from "react-native"
import { useState, useEffect } from "react"
import { useRouter } from "expo-router"
import { Search, X, Utensils, Layers } from "lucide-react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"
import { CategoryCard } from "@/components/customer/categoryCard"
import { FoodCard } from "@/components/customer/foodCard"
import { EmptyState } from "@/components/emptyState"
import { LoadingState } from "@/components/loadingState"
import { Restaurant } from "@/types/restaurant"
import { Category } from "@/types/category"
import { MenuItem } from "@/types/menuItem"
import { getRestaurant } from "@/services/restaurantService"
import { getCategories } from "@/services/categoryService"
import { getMenuItems } from "@/services/menuService"
import { getErrorMessage } from "@/utils/errorHandler"

export default function Home() {

    const router = useRouter()
    const { width } = useWindowDimensions()
    const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
    const [categories, setCategories] = useState<Category[]>([])
    const [menuItems, setMenuItems] = useState<MenuItem[]>([])
    const [search, setSearch] = useState("")
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    const isDesktop = width >= 1000
    const cardWidth = isDesktop ? "23.5%" : width >= 720 ? "32%" : width >= 360 ? "49%" : "100%"

    // get restaurant, categories and menu items
    const loadData = async () => {
        try {
            setLoading(true)
            setError("")

            // get restaurant details if available
            const restaurantResponse = await getRestaurant().catch(() => null)

            const categoryResponse = await getCategories()
            const menuResponse = await getMenuItems()

            setRestaurant(restaurantResponse?.restaurant || null)
            setCategories(categoryResponse.categories)
            setMenuItems(menuResponse.menu_items)

        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadData()
    }, [])

    // filter available menu items based on search
    const filteredItems = menuItems.filter(item => {
        const query = search.trim().toLowerCase()
        const matchesSearch = item.name.toLowerCase().includes(query) ||
            (item.description || "").toLowerCase().includes(query)

        return item.is_available && matchesSearch
    })

    // loading state
    if (loading) {
        return (
            <View style={styles.center}>
                <LoadingState message="Loading menu..." />
            </View>
        )
    }
    // error state
    if (error) {
        return (
            <View style={styles.center}>
                <EmptyState icon={<Utensils size={42} color={Colors.primary} />} title="Unable to Load Menu" description={error} buttonTitle="Try Again" onPress={loadData} />
            </View>
        )
    }

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <View style={[styles.content, isDesktop && styles.desktopContent]}>

                {/* welcome section */}
                <View style={styles.welcome}>
                    <Text style={[styles.heading, isDesktop && styles.desktopHeading]}>What are you craving?</Text>
                </View>

                {/* search bar */}
                <View style={styles.searchContainer}>
                    <Search size={21} color={Colors.textSecondary} />
                    <TextInput style={styles.searchInput} accessibilityLabel="Search menu" placeholder="Search for a dish..." placeholderTextColor={Colors.textSecondary} value={search} onChangeText={setSearch} />
                    {search !== "" && (
                        <Pressable style={styles.clearButton} accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setSearch("")}>
                            <X size={18} color={Colors.textSecondary} />
                        </Pressable>
                    )}
                </View>

                {!search.trim() && (
                    <>
                        <View style={styles.banner}>
                            <Image source={restaurant?.image_url ? { uri: restaurant.image_url } : require("../../../assets/images/food-spread.jpg")} style={[styles.bannerImage, isDesktop && styles.desktopBanner]} resizeMode="cover"/>
                            <View style={[styles.overlay, isDesktop && styles.desktopOverlay]}>
                                <Text style={styles.bannerTitle}>A taste beyond the ordinary.</Text>
                                <Pressable accessibilityRole="button" style={styles.bannerButton} onPress={() => router.push("/menu")}>
                                    <Text style={styles.bannerButtonText}>Explore Menu</Text>
                                </Pressable>
                            </View>
                        </View>

                        {/* explore categories */}
                        <View style={styles.section}>
                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionTitle}>Categories</Text>
                                <Pressable onPress={() => router.push("/menu")}>
                                    <Text style={styles.link}>View all</Text>
                                </Pressable>
                            </View>
                            {categories.length === 0 ? (
                                <EmptyState icon={<Layers size={42} color={Colors.primary} />} title="No Categories Available" description="Our food categories will appear here once they are available." />
                            ) : (
                                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
                                    {categories.map(category => (
                                        <CategoryCard key={category.id} category={category} onPress={() => router.push({ pathname: "/menu", params: { categoryId: category.id } })} />
                                    ))}
                                </ScrollView>
                            )}
                        </View>
                    </>
                )}

                {/* discover dishes */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>{search.trim() ? "Search Results" : "Discover our dishes"}</Text>

                        {!search.trim() && (
                            <Pressable onPress={() => router.push("/menu")}>
                                <Text style={styles.link}>View all</Text>
                            </Pressable>
                        )}
                    </View>
                    {/* empty search results */}
                    {filteredItems.length === 0 && search.trim() !== "" && (
                        <EmptyState icon={<Search size={42} color={Colors.primary} />} title="No Meals Found" description="Try searching for something else." buttonTitle="Clear Search" onPress={() => setSearch("")} />
                    )}

                    {/* empty menu */}
                    {filteredItems.length === 0 && search.trim() === "" && (
                        <EmptyState icon={<Utensils size={42} color={Colors.primary} />} title="No Meals Available" description="Our menu is currently being updated. Please check again later." buttonTitle="Refresh Menu" onPress={loadData} />
                    )}
                    {/* available menu items */}
                    {filteredItems.length > 0 && (
                        <View style={styles.foodGrid}>
                            {(search.trim() ? filteredItems : filteredItems.slice(0, 8)).map(item => (
                                <View key={item.id} style={{ width: cardWidth }}>
                                    <FoodCard item={item} onPress={() => router.push({ pathname: "/foodDetails", params: { id: item.id } })} />
                                </View>
                            ))}
                        </View>
                    )}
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
    welcome: {
        gap: 6
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 30,
        color: Colors.primary
    },
    desktopHeading: {
        fontSize: 42
    },
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        backgroundColor: "#1D1D1D",
        paddingHorizontal: 14
    },
    searchInput: {
        flex: 1,
        minHeight: 48,
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.text
    },
    clearButton: {
        minWidth: 44,
        minHeight: 44,
        alignItems: "center",
        justifyContent: "center"
    },
    banner: {
        borderRadius: 10,
        overflow: "hidden"
    },
    bannerImage: {
        width: "100%",
        height: 300
    },
    desktopBanner: {
        height: 380
    },
    overlay: {
        position: "absolute",
        bottom: 12,
        left: 12,
        right: 12,
        backgroundColor: "rgba(21,21,21,0.85)",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.14)",
        borderRadius: 8,
        alignItems: "flex-start",
        padding: 16,
        gap: 14
    },
    desktopOverlay: {
        left: 24,
        bottom: 24,
        right: "auto",
        width: 360,
        padding: 24
    },
    bannerTitle: {
        fontFamily: Fonts.headingBold,
        fontSize: 28,
        color: Colors.primary
    },
    bannerButton: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: Colors.primary,
        paddingHorizontal: 18,
        minHeight: 44,
        justifyContent: "center",
        borderRadius: 6,
        gap: 10
    },
    bannerButtonText: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.secondary
    },
    section: {
        gap: 18
    },
    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 10
    },
    sectionTitle: {
        flex: 1,
        fontFamily: Fonts.headingBold,
        fontSize: 23,
        color: Colors.primary
    },
    link: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.primary
    },
    categories: {
        gap: 16
    },
    foodGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        columnGap: "2%",
        rowGap: 16
    },
    center: {
        flex: 1,
        backgroundColor: Colors.background,
        justifyContent: "center",
        alignItems: "center",
        padding: 24
    }
})