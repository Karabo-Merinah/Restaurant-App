import { View, Text, StyleSheet, ScrollView, Image, TextInput, Pressable, useWindowDimensions } from "react-native"
import { useState, useEffect } from "react"
import { useRouter } from "expo-router"
import { Search, ArrowUpRight, Utensils, Layers } from "lucide-react-native"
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
                <EmptyState icon={<Utensils size={42} color={Colors.primary} />} title="Unable to Load Menu"
                    description={error}
                    buttonTitle="Try Again"
                    onPress={loadData}
                />
            </View>
        )
    }

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <View style={[styles.content, isDesktop && styles.desktopContent]}>

                {/* welcome section */}
                <View style={styles.welcome}>
                    <Text style={styles.eyebrow}>WELCOME TO TERRA & THYME</Text>
                    <Text style={[styles.heading, isDesktop && styles.desktopHeading]}>Discover your next favourite.</Text>
                    <Text style={styles.description}>Exceptional flavours, thoughtfully prepared for you.</Text>
                </View>

                {/* search bar */}
                <View style={styles.searchContainer}>
                    <Search size={21} color={Colors.textSecondary} />
                    <TextInput style={styles.searchInput} placeholder="Search for your favourite dish..." placeholderTextColor={Colors.textSecondary} value={search} onChangeText={setSearch} />
                </View>

                {!search.trim() && (
                    <>
                        {/* restaurant banner */}
                        <View style={styles.banner}>
                            <Image source={restaurant?.image_url ? { uri: restaurant.image_url } : require("../../../assets/images/food-spread.jpg")} style={[styles.bannerImage, isDesktop && styles.desktopBanner]} resizeMode="cover"/>
                            <View style={styles.overlay}>
                                <Text style={styles.bannerTitle}>A Taste Beyond the Ordinary.</Text>
                                <Text style={styles.bannerDescription}>Discover something delicious today.</Text>

                                <Pressable style={styles.bannerButton} onPress={() => router.push("/menu")}>
                                    <Text style={styles.bannerButtonText}>Explore Menu</Text>
                                    <ArrowUpRight size={18} color={Colors.secondary} />
                                </Pressable>
                            </View>
                        </View>

                        {/* explore categories */}
                        <View style={styles.section}>
                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionTitle}>Explore Categories</Text>

                                <Pressable onPress={() => router.push("/menu")}>
                                    <Text style={styles.link}>View all</Text>
                                </Pressable>
                            </View>

                            {categories.length === 0 ? (
                                <EmptyState icon={<Layers size={42} color={Colors.primary} />} title="No Categories Available" description="Our food categories will appear here once they are available."
                                />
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
                        <Text style={styles.sectionTitle}>{search.trim() ? "Search Results" : "Discover Our Dishes"}</Text>

                        {!search.trim() && (
                            <Pressable onPress={() => router.push("/menu")}>
                                <Text style={styles.link}>View all</Text>
                            </Pressable>
                        )}
                    </View>
                    {/* empty search results */}
                    {filteredItems.length === 0 && search.trim() !== "" && (
                        <EmptyState icon={<Search size={42} color={Colors.primary} />} title="No Meals Found"
                            description="We couldn't find any dishes matching your search. Try searching for something else."
                            buttonTitle="Clear Search"
                            onPress={() => setSearch("")}
                        />
                    )}

                    {/* empty menu */}
                    {filteredItems.length === 0 && search.trim() === "" && (
                        <EmptyState icon={<Utensils size={42} color={Colors.primary} />} title="No Meals Available"
                            description="Our menu is currently being updated. Please check again later."
                            buttonTitle="Refresh Menu"
                            onPress={loadData}
                        />
                    )}
                    {/* available menu items */}
                    {filteredItems.length > 0 && (
                        <View style={styles.foodGrid}>
                            {(search.trim() ? filteredItems : filteredItems.slice(0, 8)).map(item => (
                                <View key={item.id} style={[styles.foodItem, { width: isDesktop ? "23.5%" : "48%" }]}>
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
        padding: 20,
        gap: 28
    },
    desktopContent: {
        paddingHorizontal: 48,
        paddingVertical: 32
    },
    welcome: {
        gap: 10
    },
    eyebrow: {
        fontFamily: Fonts.medium,
        fontSize: 11,
        letterSpacing: 2,
        color: Colors.primary
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 32,
        color: Colors.primary
    },
    desktopHeading: {
        fontSize: 48
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary
    },
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 4,
        paddingHorizontal: 14
    },
    searchInput: {
        flex: 1,
        paddingVertical: 14,
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.text
    },
    banner: {
        borderRadius: 6,
        overflow: "hidden"
    },
    bannerImage: {
        width: "100%",
        height: 260
    },
    desktopBanner: {
        height: 380
    },
    overlay: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: "rgba(0,0,0,0.55)",
        justifyContent: "center",
        alignItems: "flex-start",
        padding: 24,
        gap: 14
    },
    bannerTitle: {
        fontFamily: Fonts.headingBold,
        fontSize: 30,
        color: Colors.primary,
        maxWidth: 350
    },
    bannerDescription: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.white
    },
    bannerButton: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: Colors.primary,
        paddingHorizontal: 18,
        paddingVertical: 12,
        borderRadius: 4,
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
        justifyContent: "space-between",
        rowGap: 18
    },
    foodItem: {
        marginBottom: 4
    },
    center: {
        flex: 1,
        backgroundColor: Colors.background,
        justifyContent: "center",
        alignItems: "center",
        padding: 24
    }
})