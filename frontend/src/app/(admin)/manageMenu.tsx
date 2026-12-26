import { View, Text, Pressable, StyleSheet, useWindowDimensions } from "react-native"
import { useState, useCallback } from "react"
import { useRouter, useFocusEffect } from "expo-router"
import { ImagePickerAsset } from "expo-image-picker"
import { AdminPage } from "@/components/admin/adminPage"
import { AdminImagePicker } from "@/components/admin/imagePicker"
import { AdminMenuCard } from "@/components/admin/adminMenuCard"
import { ConfirmDialog } from "@/components/admin/confirmDialog"
import { AvailabilitySwitch } from "@/components/admin/availabilitySwitch"
import { EmptyState } from "@/components/emptyState"
import { LoadingState } from "@/components/loadingState"
import { Input } from "@/components/input"
import { Button } from "@/components/button"
import { Category } from "@/types/category"
import { MenuItem } from "@/types/menuItem"
import { getCategories } from "@/services/categoryService"
import { getMenuItems, createMenuItem, updateMenuItem, deleteMenuItem, updateMenuItemAvailability } from "@/services/menuService"
import { appendImage } from "@/utils/imageUpload"
import { getErrorMessage } from "@/utils/errorHandler"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

export default function ManageMenu() {

    const router = useRouter()
    const { width } = useWindowDimensions()

    const [menuItems, setMenuItems] = useState<MenuItem[]>([])
    const [categories, setCategories] = useState<Category[]>([])

    const [editingItem, setEditingItem] = useState<MenuItem | null>(null)
    const [deletingItem, setDeletingItem] = useState<MenuItem | null>(null)
    const [selectedImage, setSelectedImage] = useState<ImagePickerAsset | null>(null)

    const [name, setName] = useState("")
    const [description, setDescription] = useState("")
    const [price, setPrice] = useState("")
    const [categoryId, setCategoryId] = useState<number | null>(null)
    const [available, setAvailable] = useState(true)

    const [search, setSearch] = useState("")
    const [showForm, setShowForm] = useState(false)
    const [loading, setLoading] = useState(false)
    const [fetching, setFetching] = useState(true)
    const [error, setError] = useState("")
    const [fetchError, setFetchError] = useState("")
    const [message, setMessage] = useState("")

    // get menu items and categories
    const loadData = async () => {
        try {
            setFetching(true)
            setFetchError("")

            const menuResponse = await getMenuItems()
            const categoryResponse = await getCategories()

            setMenuItems(menuResponse.menu_items)
            setCategories(categoryResponse.categories)

        } catch (error) {
            setFetchError(getErrorMessage(error))
        } finally {
            setFetching(false)
        }
    }

    useFocusEffect(
        useCallback(() => {
            loadData()
        }, [])
    )

    // open the add menu item form
    const addMenuItem = () => {
        setEditingItem(null)
        setSelectedImage(null)
        setName("")
        setDescription("")
        setPrice("")
        setCategoryId(null)
        setAvailable(true)
        setError("")
        setMessage("")
        setShowForm(true)
    }

    // populate the form with existing menu item details
    const editForm = (item: MenuItem) => {
        setEditingItem(item)
        setSelectedImage(null)
        setName(item.name)
        setDescription(item.description)
        setPrice(String(item.price))
        setCategoryId(item.category_id)
        setAvailable(item.is_available)
        setError("")
        setMessage("")
        setShowForm(true)
    }

    // close and reset the menu item form
    const cancelForm = () => {
        setShowForm(false)
        setEditingItem(null)
        setSelectedImage(null)
        setName("")
        setDescription("")
        setPrice("")
        setCategoryId(null)
        setAvailable(true)
        setError("")
    }

    // create or update a menu item
    const saveMenuItem = async () => {

        if (loading || fetching || fetchError) return

        setError("")
        setMessage("")

        if (!name.trim() || !description.trim() || !price.trim() || !categoryId) {
            setError("Please complete all fields.")
            return
        }

        if (!Number.isFinite(Number(price)) || Number(price) < 0) {
            setError("Please enter a valid price.")
            return
        }

        if (!editingItem && !selectedImage) {
            setError("Please select a food image.")
            return
        }

        try {
            setLoading(true)

            const formData = new FormData()

            formData.append("category_id", String(categoryId))
            formData.append("name", name.trim())
            formData.append("description", description.trim())
            formData.append("price", price)
            formData.append("is_available", String(available))

            if (selectedImage) {
                appendImage(formData, selectedImage)
            }

            if (editingItem) {
                await updateMenuItem(editingItem.id, formData)
            } else {
                await createMenuItem(formData)
            }

            cancelForm()
            setMessage("Menu item saved successfully.")

            await loadData()

        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    // delete a menu item
    const deleteMenuItems = async () => {

        if (!deletingItem || loading) return

        try {
            setLoading(true)
            setError("")
            setMessage("")

            await deleteMenuItem(deletingItem.id)

            setDeletingItem(null)
            setMessage("Menu item deleted successfully.")

            await loadData()

        } catch (error) {
            setError(getErrorMessage(error))
            setDeletingItem(null)
        } finally {
            setLoading(false)
        }
    }

    // change menu item availability
    const itemAvailability = async (id: number, value: boolean) => {

        if (loading || fetching || showForm) return

        try {
            setLoading(true)
            setError("")
            setMessage("")

            await updateMenuItemAvailability(id, value)

            setMessage("Availability updated successfully.")

            await loadData()

        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    // filter menu items by name
    const filteredItems = menuItems.filter(item =>
        item.name.toLowerCase().includes(search.trim().toLowerCase())
    )

    return (
        <AdminPage title="Menu Management" description="Manage food items, prices, images and meal options." scrollToTop={showForm}>
            {/* loading state */}
            {fetching && <LoadingState message="Loading menu items..." />}

            {/* error state */}
            {!fetching && fetchError !== "" && (
                <EmptyState title="Unable to Load Menu Items"
                    description={fetchError} buttonTitle="Try Again" onPress={loadData} />
            )}

            {/* categories required */}
            {!fetching && !fetchError && categories.length === 0 && (
                <EmptyState image={require("../../../assets/images/empty-states/empty-folder.png")} title="No Categories Available"
                    description="Create a category before adding food items to your restaurant menu."
                    buttonTitle="Manage Categories" onPress={() => router.push("/manageCategories")} />
            )}

            {!fetching && !fetchError && categories.length > 0 && (
                <>
                    {/* search and add menu item */}
                    {!showForm && (
                        <View style={styles.toolbar}>
                            <View style={styles.search}>
                                <Input label="Search Menu Items" placeholder="Search by name..." value={search} onChangeText={setSearch} />
                            </View>

                            <Button title="Add Menu Item" onPress={addMenuItem} disabled={loading} />
                        </View>
                    )}

                    {message !== "" && <Text style={styles.success}>{message}</Text>}

                    {!showForm && error !== "" && <Text style={styles.error}>{error}</Text>}

                    {/* add and edit form */}
                    {showForm && (
                        <View style={styles.form}>
                            <Text style={styles.heading}>{editingItem ? "Edit Menu Item" : "Add Menu Item"}</Text>

                            <AdminImagePicker image={selectedImage?.uri || editingItem?.image_url || ""} onSelect={setSelectedImage} />
                            <Input label="Food Name" value={name} onChangeText={setName} />
                            <Input label="Description" value={description} onChangeText={setDescription} multiline />
                            <Input label="Price (R)" value={price} onChangeText={setPrice} keyboardType="decimal-pad" />

                            <Text style={styles.label}>Select Category</Text>

                            <View style={styles.categories}>
                                {categories.map(category => (
                                    <Pressable key={category.id} style={[styles.category, categoryId === category.id && styles.selectedCategory]} onPress={() => setCategoryId(category.id)} disabled={loading} accessibilityRole="radio" accessibilityState={{ checked: categoryId === category.id }}>
                                        <Text style={[styles.categoryText, categoryId === category.id && styles.selectedText]}>{category.name}</Text>
                                    </Pressable>
                                ))}
                            </View>

                            <AvailabilitySwitch available={available} onChange={setAvailable} disabled={loading} />

                            {error !== "" && <Text style={styles.error}>{error}</Text>}

                            <Button title={editingItem ? "Save Changes" : "Create Menu Item"} onPress={saveMenuItem} loading={loading} disabled={loading} />
                            <Button title="Cancel" outlined onPress={cancelForm} disabled={loading} />
                        </View>
                    )}

                    {!showForm && (
                        <>
                            <Text style={styles.heading}>All Menu Items ({filteredItems.length})</Text>

                    {/* no menu items available */}
                    {menuItems.length === 0 && !showForm && (
                        <EmptyState image={require("../../../assets/images/empty-states/empty-folder.png")} title="No Menu Items Yet"
                            description="Add your first food item to start building your restaurant menu."
                            buttonTitle="Add Menu Item" onPress={addMenuItem} />
                    )}

                    {/* no matching search results */}
                    {menuItems.length > 0 && filteredItems.length === 0 && (
                        <EmptyState image={require("../../../assets/images/empty-states/empty-folder.png")} title="No Menu Items Found"
                            description="No menu items match your search. Try searching for a different name."
                            buttonTitle="Clear Search" onPress={() => setSearch("")} />
                    )}

                            {/* available menu items */}
                            {filteredItems.length > 0 && (
                                <View style={styles.grid}>
                                    {filteredItems.map(item => (
                                        <View key={item.id} style={{ width: width >= 1200 ? "32%" : width >= 720 ? "49%" : "100%" }}>
                                            <AdminMenuCard item={item} onEdit={() => editForm(item)} onDelete={() => setDeletingItem(item)}
                                                onAvailabilityChange={value => itemAvailability(item.id, value)}
                                                onManageOptions={() => router.push({ pathname: "/manageMenuOptions", params: { id: item.id } })}
                                                disabled={loading} />
                                        </View>
                                    ))}
                                </View>
                            )}
                        </>
                    )}
                </>
            )}

            <ConfirmDialog visible={deletingItem !== null} title="Delete Menu Item" message={`Are you sure you want to delete ${deletingItem?.name || "this item"}?`} onConfirm={deleteMenuItems} onCancel={() => setDeletingItem(null)} loading={loading} />

        </AdminPage>
    )
}

const styles = StyleSheet.create({
    toolbar: {
        flexDirection: "row",
        alignItems: "flex-end",
        flexWrap: "wrap",
        gap: 16
    },
    search: {
        flex: 1,
        minWidth: 180
    },
    form: {
        backgroundColor: "#1D1D1D",
        width: "100%",
        maxWidth: 650,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        padding: 18,
        gap: 16
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 22,
        color: Colors.primary
    },
    label: {
        fontFamily: Fonts.medium,
        fontSize: 14,
        color: Colors.primary
    },
    categories: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10
    },
    category: {
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        backgroundColor: Colors.background,
        paddingHorizontal: 16,
        minHeight: 44,
        justifyContent: "center"
    },
    selectedCategory: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary
    },
    categoryText: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.text
    },
    selectedText: {
        color: Colors.secondary
    },
    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        columnGap: "2%",
        rowGap: 16
    },
    error: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.error
    },
    success: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.success
    }
})
