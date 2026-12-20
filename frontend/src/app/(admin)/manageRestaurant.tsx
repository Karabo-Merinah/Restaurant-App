import { View, Text, StyleSheet, useWindowDimensions } from "react-native"
import { useState, useEffect } from "react"
import { ImagePickerAsset } from "expo-image-picker"
import { Store } from "lucide-react-native"
import axios from "axios"
import { AdminPage } from "@/components/admin/adminPage"
import { AdminImagePicker } from "@/components/admin/imagePicker"
import { Input } from "@/components/input"
import { Button } from "@/components/button"
import { EmptyState } from "@/components/emptyState"
import { LoadingState } from "@/components/loadingState"
import { Restaurant, RestaurantDetails } from "@/types/restaurant"
import { getRestaurant, createRestaurant, updateRestaurant } from "@/services/restaurantService"
import { appendImage } from "@/utils/imageUpload"
import { getErrorMessage } from "@/utils/errorHandler"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

export default function ManageRestaurant() {

    const { width } = useWindowDimensions()

    const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
    const [selectedImage, setSelectedImage] = useState<ImagePickerAsset | null>(null)
    const [loading, setLoading] = useState(false)
    const [fetching, setFetching] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [error, setError] = useState("")
    const [fetchError, setFetchError] = useState("")
    const [message, setMessage] = useState("")

    const [form, setForm] = useState<RestaurantDetails>({
        name: "",
        description: "",
        address: "",
        phone_number: "",
        email: "",
        opening_time: "",
        closing_time: ""
    })

    const isDesktop = width >= 1200

    // get existing restaurant details
    const loadRestaurant = async () => {
        try {
            setFetching(true)
            setFetchError("")

            const response = await getRestaurant()
            const data = response.restaurant

            setRestaurant(data)

            setForm({
                name: data.name,
                description: data.description,
                address: data.address,
                phone_number: data.phone_number,
                email: data.email,
                opening_time: data.opening_time,
                closing_time: data.closing_time
            })

            setShowForm(true)

        } catch (error) {

            if (axios.isAxiosError(error) && error.response?.status === 404) {
                setRestaurant(null)
                setShowForm(false)
            } else {
                setFetchError(getErrorMessage(error))
            }

        } finally {
            setFetching(false)
        }
    }

    useEffect(() => {
        loadRestaurant()
    }, [])

    // open the form to create a restaurant
    const addRestaurant = () => {
        setForm({
            name: "",
            description: "",
            address: "",
            phone_number: "",
            email: "",
            opening_time: "",
            closing_time: ""
        })

        setSelectedImage(null)
        setError("")
        setMessage("")
        setShowForm(true)
    }

    // update form fields
    const changeForm = (field: keyof RestaurantDetails, value: string) => {
        setForm(previous => ({ ...previous, [field]: value }))
    }

    // create or update restaurant details
    const saveDetails = async () => {

        if (loading || fetching || fetchError) return

        setError("")
        setMessage("")

        if (!form.name.trim() || !form.description.trim() || !form.address.trim() || !form.phone_number.trim() || !form.email.trim() || !form.opening_time || !form.closing_time) {
            setError("Please complete all fields.")
            return
        }

        if (!restaurant && !selectedImage) {
            setError("Please select a restaurant image.")
            return
        }

        try {
            setLoading(true)

            const formData = new FormData()

            formData.append("name", form.name.trim())
            formData.append("description", form.description.trim())
            formData.append("address", form.address.trim())
            formData.append("phone_number", form.phone_number.trim())
            formData.append("email", form.email.trim())
            formData.append("opening_time", form.opening_time)
            formData.append("closing_time", form.closing_time)

            if (selectedImage) {
                appendImage(formData, selectedImage)
            }

            if (restaurant) {
                await updateRestaurant(restaurant.id, formData)
            } else {
                await createRestaurant(formData)
            }

            setSelectedImage(null)
            setMessage("Restaurant details saved successfully.")

            await loadRestaurant()

        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    return (
        <AdminPage title="Restaurant Management" description="Manage your restaurant information and operating hours.">

            {/* loading state */}
            {fetching && <LoadingState message="Loading restaurant details..." />}

            {/* error state */}
            {!fetching && fetchError !== "" && (
                <EmptyState icon={<Store size={42} color={Colors.primary} />} title="Unable to Load Restaurant" description={fetchError} buttonTitle="Try Again" onPress={loadRestaurant} />
            )}

            {/* no restaurant available */}
            {!fetching && !fetchError && !restaurant && !showForm && (
                <EmptyState icon={<Store size={42} color={Colors.primary} />} title="No Restaurant Yet" description="Create your restaurant to start managing its information, menu and operating hours." buttonTitle="Create Restaurant" onPress={addRestaurant} />
            )}

            {/* restaurant information form */}
            {!fetching && !fetchError && showForm && (
                <View style={[styles.layout, isDesktop && styles.desktopLayout]}>

                    {/* restaurant image */}
                    <View style={styles.imageSection}>
                        <AdminImagePicker image={selectedImage?.uri || restaurant?.image_url || ""} onSelect={setSelectedImage} />
                    </View>

                    {/* restaurant information */}
                    <View style={styles.formSection}>
                        <Text style={styles.sectionTitle}>Restaurant Information</Text>

                        <Input label="Restaurant Name" value={form.name} onChangeText={value => changeForm("name", value)} editable={!loading} />
                        <Input label="Description" value={form.description} onChangeText={value => changeForm("description", value)} multiline editable={!loading} />
                        <Input label="Address" value={form.address} onChangeText={value => changeForm("address", value)} editable={!loading} />
                        <Input label="Contact Number" value={form.phone_number} onChangeText={value => changeForm("phone_number", value)} keyboardType="phone-pad" editable={!loading} />
                        <Input label="Email Address" value={form.email} onChangeText={value => changeForm("email", value)} keyboardType="email-address" autoCapitalize="none" editable={!loading} />

                        {/* operating hours */}
                        <View style={styles.hoursSection}>
                            <Text style={styles.sectionTitle}>Operating Hours</Text>
                            <View style={styles.hours}>
                                <View style={styles.timeInput}>
                                    <Input label="Opening Time" placeholder="08:00" value={form.opening_time} onChangeText={value => changeForm("opening_time", value)} editable={!loading} />
                                </View>
                                <View style={styles.timeInput}>
                                    <Input label="Closing Time" placeholder="22:00" value={form.closing_time} onChangeText={value => changeForm("closing_time", value)} editable={!loading} />
                                </View>
                            </View>
                        </View>

                        {error !== "" && <Text style={styles.error}>{error}</Text>}
                        {message !== "" && <Text style={styles.success}>{message}</Text>}

                        <Button title={restaurant ? "Save Changes" : "Create Restaurant"} onPress={saveDetails} loading={loading} disabled={loading || fetching} />

                        {!restaurant && <Button title="Cancel" outlined onPress={() => setShowForm(false)} disabled={loading} />}
                    </View>

                </View>
            )}

        </AdminPage>
    )
}

const styles = StyleSheet.create({
    layout: {
        gap: 24
    },
    desktopLayout: {
        flexDirection: "row",
        alignItems: "flex-start"
    },
    imageSection: {
        flex: 1,
        minWidth: 0,
        backgroundColor: "#1D1D1D",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        padding: 16
    },
    formSection: {
        flex: 2,
        minWidth: 0,
        backgroundColor: "#1D1D1D",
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
    hoursSection: {
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        paddingTop: 16,
        gap: 14
    },
    hours: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12
    },
    timeInput: {
        flex: 1,
        minWidth: 120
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
