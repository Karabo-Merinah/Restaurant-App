import { View, Text, StyleSheet, ScrollView, TextInput, Pressable, useWindowDimensions } from "react-native"
import { useState, useEffect } from "react"
import { useRouter, useLocalSearchParams } from "expo-router"
import { Search, X, Utensils } from "lucide-react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"
import { FoodCard } from "@/components/customer/foodCard"
import { EmptyState } from "@/components/emptyState"
import { LoadingState } from "@/components/loadingState"
import { Category } from "@/types/category"
import { MenuItem } from "@/types/menuItem"
import { getCategories } from "@/services/categoryService"
import { getMenuItems } from "@/services/menuService"
import { getErrorMessage } from "@/utils/errorHandler"

export default function Menu() {

    const router = useRouter()
    const { width } = useWindowDimensions()
    const { categoryId } = useLocalSearchParams()

    const [categories, setCategories] = useState<Category[]>([])
    const [menuItems, setMenuItems] = useState<MenuItem[]>([])
    const [selectedCategory, setSelectedCategory] = useState<number | null>(null)
    const [search, setSearch] = useState("")
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    const isDesktop = width >= 1000
    const cardWidth = isDesktop ? "23.5%" : width >= 720 ? "32%" : width >= 360 ? "49%" : "100%"

    // get categories and menu items
    const loadData = async () => {
        try {
            setLoading(true)
            setError("")

            const categoryResponse = await getCategories()
            const menuResponse = await getMenuItems()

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

    // select the category chosen from the home page
    useEffect(() => {
        setSelectedCategory(categoryId ? Number(categoryId) : null)
    }, [categoryId])

    // filter menu items by category and search
    const filteredItems = menuItems.filter(item => {

        const query = search.trim().toLowerCase()
        const matchesCategory = selectedCategory === null || item.category_id === selectedCategory
        const matchesSearch = item.name.toLowerCase().includes(query) || (item.description || "").toLowerCase().includes(query)

        return item.is_available && matchesCategory && matchesSearch
    })

    // clear search and category filters
    const clearFilters = () => {
        setSearch("")
        setSelectedCategory(null)
    }

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <View style={[styles.content, isDesktop && styles.desktopContent]}>

                {/* page heading */}
                <View style={styles.header}>
                    <Text style={[styles.heading, isDesktop && styles.desktopHeading]}>Our Menu</Text>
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

                {/* category tabs */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
                    <Pressable style={[styles.category, selectedCategory === null && styles.activeCategory]} onPress={() => setSelectedCategory(null)} accessibilityRole="button" accessibilityState={{ selected: selectedCategory === null }}>
                        <Text style={[styles.categoryText, selectedCategory === null && styles.activeCategoryText]}>All</Text>
                    </Pressable>
                    {categories.map(category => (
                        <Pressable key={category.id} style={[styles.category, selectedCategory === category.id && styles.activeCategory]} onPress={() => setSelectedCategory(category.id)} accessibilityRole="button" accessibilityState={{ selected: selectedCategory === category.id }}>
                            <Text style={[styles.categoryText, selectedCategory === category.id && styles.activeCategoryText]}>{category.name}</Text>
                        </Pressable>
                    ))}
                </ScrollView>

                {/* menu heading */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>{categories.find(category => category.id === selectedCategory)?.name || "All Dishes"}</Text>
                    {!loading && !error && <Text style={styles.description}>{filteredItems.length} {filteredItems.length === 1 ? "item" : "items"}</Text>}
                </View>

                {/* loading state */}
                {loading && <LoadingState message="Loading menu..." />}

                {/* error state */}
                {!loading && error !== "" && (
                   <EmptyState title="Unable to Load Menu" description={error}  buttonTitle="Try Again" onPress={loadData}/>
                )}

                {/* empty menu */}
                {!loading && !error && filteredItems.length === 0 && (
                    <EmptyState image={require("../../../assets/images/empty-states/empty-folder.png")} title="No Meals Found"
                        description="Try a different search or explore another category."
                        buttonTitle="View All Meals" onPress={clearFilters} />
                )}

                {/* menu items */}
                {!loading && !error && filteredItems.length > 0 && (
                    <View style={styles.foodGrid}>
                        {filteredItems.map(item => (
                            <View key={item.id} style={{ width: cardWidth }}>
                                <FoodCard item={item} onPress={() => router.push({ pathname: "/foodDetails", params: { id: item.id } })} />
                            </View>
                        ))}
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
        padding: 16,
        gap: 24
    },
    desktopContent: {
        paddingHorizontal: 48,
        paddingVertical: 32
    },
    header: {
        gap: 6
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 34,
        color: Colors.primary
    },
    desktopHeading: {
        fontSize: 42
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
        backgroundColor: "#1D1D1D",
        borderRadius: 8,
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
    categories: {
        gap: 10
    },
    category: {
        paddingHorizontal: 20,
        minHeight: 44,
        justifyContent: "center",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        backgroundColor: "#1D1D1D"
    },
    activeCategory: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary
    },
    categoryText: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.textSecondary
    },
    activeCategoryText: {
        color: Colors.secondary
    },
    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 12
    },
    sectionTitle: {
        flex: 1,
        fontFamily: Fonts.headingBold,
        fontSize: 24,
        color: Colors.primary
    },
    foodGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        columnGap: "2%",
        rowGap: 16
    }
})
