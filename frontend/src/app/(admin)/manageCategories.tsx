import { View, Text, StyleSheet, useWindowDimensions } from "react-native"
import { useState, useCallback } from "react"
import { useFocusEffect, useRouter } from "expo-router"
import { ImagePickerAsset } from "expo-image-picker"
import axios from "axios"
import { AdminPage } from "@/components/admin/adminPage"
import { AdminImagePicker } from "@/components/admin/imagePicker"
import { AdminCategoryCard } from "@/components/admin/adminCategoryCard"
import { ConfirmDialog } from "@/components/admin/confirmDialog"
import { EmptyState } from "@/components/emptyState"
import { LoadingState } from "@/components/loadingState"
import { Input } from "@/components/input"
import { Button } from "@/components/button"
import { Category } from "@/types/category"
import { getRestaurant } from "@/services/restaurantService"
import { getCategories, createCategory, updateCategory, deleteCategory } from "@/services/categoryService"
import { appendImage } from "@/utils/imageUpload"
import { getErrorMessage } from "@/utils/errorHandler"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

export default function ManageCategories() {

    const router = useRouter()
    const { width } = useWindowDimensions()

    const [categories, setCategories] = useState<Category[]>([])
    const [restaurantId, setRestaurantId] = useState<number | null>(null)
    const [editingCategory, setEditingCategory] = useState<Category | null>(null)
    const [deletingCategory, setDeletingCategory] = useState<Category | null>(null)
    const [selectedImage, setSelectedImage] = useState<ImagePickerAsset | null>(null)

    const [name, setName] = useState("")
    const [description, setDescription] = useState("")
    const [search, setSearch] = useState("")
    const [showForm, setShowForm] = useState(false)
    const [loading, setLoading] = useState(false)
    const [fetching, setFetching] = useState(true)
    const [error, setError] = useState("")
    const [fetchError, setFetchError] = useState("")
    const [message, setMessage] = useState("")

    const isDesktop = width >= 1200

    // get restaurant and categories
    const loadData = async () => {
        try {
            setFetching(true)
            setFetchError("")

            // check if the restaurant exists
            const restaurantResponse = await getRestaurant().catch(error => {
                if (axios.isAxiosError(error) && error.response?.status === 404) {
                    return null
                }

                throw error
            })

            if (!restaurantResponse) {
                setRestaurantId(null)
                setCategories([])
                setShowForm(false)
                return
            }

            const categoryResponse = await getCategories()

            setRestaurantId(restaurantResponse.restaurant.id)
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

    // open the add category form
    const addCategory = () => {
        setEditingCategory(null)
        setSelectedImage(null)
        setName("")
        setDescription("")
        setError("")
        setMessage("")
        setShowForm(true)
    }

    // populate the form with existing category details
    const editCategory = (category: Category) => {
        setEditingCategory(category)
        setSelectedImage(null)
        setName(category.name)
        setDescription(category.description)
        setError("")
        setMessage("")
        setShowForm(true)
    }

    // close and reset the category form
    const cancelForm = () => {
        setShowForm(false)
        setEditingCategory(null)
        setSelectedImage(null)
        setName("")
        setDescription("")
        setError("")
    }

    // create or update a category
    const savedCategory = async () => {

        if (loading || fetching || fetchError) return

        setError("")
        setMessage("")

        if (!name.trim() || !description.trim()) {
            setError("Please complete all fields.")
            return
        }

        if (!restaurantId) {
            setError("Please create the restaurant first.")
            return
        }

        if (!editingCategory && !selectedImage) {
            setError("Please select a category image.")
            return
        }

        try {
            setLoading(true)

            const formData = new FormData()

            formData.append("restaurant_id", String(restaurantId))
            formData.append("name", name.trim())
            formData.append("description", description.trim())

            if (selectedImage) {
                appendImage(formData, selectedImage)
            }

            if (editingCategory) {
                await updateCategory(editingCategory.id, formData)
            } else {
                await createCategory(formData)
            }

            cancelForm()
            setMessage("Category saved successfully.")

            await loadData()

        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    // delete the selected category
    const deleteSelectedCategory = async () => {

        if (!deletingCategory || loading) return

        try {
            setLoading(true)
            setError("")
            setMessage("")

            await deleteCategory(deletingCategory.id)

            setDeletingCategory(null)
            setMessage("Category deleted successfully.")

            await loadData()

        } catch (error) {
            setError(getErrorMessage(error))
            setDeletingCategory(null)
        } finally {
            setLoading(false)
        }
    }

    // filter categories by name
    const filteredCategories = categories.filter(category =>
        category.name.toLowerCase().includes(search.trim().toLowerCase())
    )

    return (
        <AdminPage title="Category Management" description="Create, update and organise your restaurant menu categories." scrollToTop={showForm}>

            {/* loading state */}
            {fetching && <LoadingState message="Loading categories..." />}

            {/* error state */}
            {!fetching && fetchError !== "" && (
                <EmptyState title="Unable to Load Categories"
                    description={fetchError} buttonTitle="Try Again" onPress={loadData} />
            )}

            {/* restaurant required */}
            {!fetching && !fetchError && !restaurantId && (
                <EmptyState image={require("../../../assets/images/empty-states/empty-folder.png")} title="No Restaurant Yet"
                    description="Create your restaurant before adding menu categories."
                    buttonTitle="Manage Restaurant" onPress={() => router.push("/manageRestaurant")} />
            )}

            {!fetching && !fetchError && restaurantId !== null && (
                <>
                    {/* search and add category */}
                    {!showForm && (
                        <View style={styles.toolbar}>
                            <View style={styles.search}>
                                <Input label="Search Categories" placeholder="Search by name..." value={search} onChangeText={setSearch} />
                            </View>

                            <Button title="Add Category" onPress={addCategory} disabled={loading} />
                        </View>
                    )}

                    {message !== "" && <Text style={styles.success}>{message}</Text>}

                    {!showForm && error !== "" && <Text style={styles.error}>{error}</Text>}

                    {/* add and edit category form */}
                    {showForm && (
                        <View style={styles.form}>
                            <Text style={styles.sectionTitle}>{editingCategory ? "Edit Category" : "Add Category"}</Text>

                            <AdminImagePicker image={selectedImage?.uri || editingCategory?.image_url || ""} onSelect={setSelectedImage} />
                            <Input label="Category Name" value={name} onChangeText={setName} />
                            <Input label="Description" value={description} onChangeText={setDescription} multiline />

                            {error !== "" && <Text style={styles.error}>{error}</Text>}

                            <Button title={editingCategory ? "Save Changes" : "Create Category"} onPress={savedCategory} loading={loading} disabled={loading} />
                            <Button title="Cancel" outlined onPress={cancelForm} disabled={loading} />
                        </View>
                    )}

                    {!showForm && (
                        <>
                            <Text style={styles.sectionTitle}>All Categories ({filteredCategories.length})</Text>

                    {/* no categories available */}
                    {categories.length === 0 && !showForm && (
                        <EmptyState image={require("../../../assets/images/empty-states/empty-folder.png")} title="No Categories Yet"
                            description="Create your first category to start organising your restaurant menu."
                            buttonTitle="Add Category" onPress={addCategory} />
                    )}

                    {/* no matching search results */}
                    {categories.length > 0 && filteredCategories.length === 0 && (
                        <EmptyState image={require("../../../assets/images/empty-states/empty-folder.png")} title="No Categories Found"
                            description="No categories match your search. Try searching for a different name."
                            buttonTitle="Clear Search" onPress={() => setSearch("")} />
                    )}

                            {/* available categories */}
                            {filteredCategories.length > 0 && (
                                <View style={styles.grid}>
                                    {filteredCategories.map(category => (
                                        <View key={category.id} style={{ width: isDesktop ? "32%" : width >= 720 ? "49%" : "100%" }}>
                                            <AdminCategoryCard category={category} onEdit={() => {
                                                if (!loading && !showForm) editCategory(category)
                                            }} onDelete={() => {
                                                if (!loading && !showForm) setDeletingCategory(category)
                                            }} />
                                        </View>
                                    ))}
                                </View>
                            )}
                        </>
                    )}
                </>
            )}

            <ConfirmDialog visible={deletingCategory !== null} title="Delete Category" message={`Are you sure you want to delete ${deletingCategory?.name || "this category"}?`} onConfirm={deleteSelectedCategory} onCancel={() => setDeletingCategory(null)} loading={loading} />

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
    sectionTitle: {
        fontFamily: Fonts.headingBold,
        fontSize: 22,
        color: Colors.primary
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
