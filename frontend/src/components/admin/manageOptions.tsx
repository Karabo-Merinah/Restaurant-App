import { View, Text, StyleSheet, useWindowDimensions } from "react-native"
import { useState, useCallback } from "react"
import { useFocusEffect } from "expo-router"
import { Salad, PlusCircle, Search } from "lucide-react-native"
import { AdminPage } from "@/components/admin/adminPage"
import { AdminOptionCard } from "@/components/admin/adminOptionCard"
import { AvailabilitySwitch } from "@/components/admin/availabilitySwitch"
import { ConfirmDialog } from "@/components/admin/confirmDialog"
import { EmptyState } from "@/components/emptyState"
import { LoadingState } from "@/components/loadingState"
import { Input } from "@/components/input"
import { Button } from "@/components/button"
import { MenuOption } from "@/types/menuOption"
import { getSides, createSide, updateSide, deleteSide, updateSideAvailability } from "@/services/sideService"
import { getExtras, createExtra, updateExtra, deleteExtra, updateExtraAvailability } from "@/services/extraService"
import { getErrorMessage } from "@/utils/errorHandler"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface ManageOptionsProps {
    type: "sides" | "extras"
}

export const ManageOptions = ({ type }: ManageOptionsProps) => {

    const { width } = useWindowDimensions()

    const isSide = type === "sides"
    const label = isSide ? "Side" : "Extra"

    const [options, setOptions] = useState<MenuOption[]>([])
    const [editingOption, setEditingOption] = useState<MenuOption | null>(null)
    const [deletingOption, setDeletingOption] = useState<MenuOption | null>(null)

    const [name, setName] = useState("")
    const [price, setPrice] = useState("")
    const [available, setAvailable] = useState(true)
    const [search, setSearch] = useState("")
    const [showForm, setShowForm] = useState(false)
    const [loading, setLoading] = useState(false)
    const [fetching, setFetching] = useState(true)
    const [error, setError] = useState("")
    const [fetchError, setFetchError] = useState("")
    const [message, setMessage] = useState("")

    const OptionIcon = isSide ? Salad : PlusCircle

    // get sides or extras
    const loadOptions = async () => {
        try {
            setFetching(true)
            setFetchError("")

            if (isSide) {
                const response = await getSides()
                setOptions(response.sides)
            } else {
                const response = await getExtras()
                setOptions(response.extras)
            }

        } catch (error) {
            setFetchError(getErrorMessage(error))
        } finally {
            setFetching(false)
        }
    }

    useFocusEffect(
        useCallback(() => {
            loadOptions()
        }, [type])
    )

    // open the add form
    const addForm = () => {
        setEditingOption(null)
        setName("")
        setPrice("")
        setAvailable(true)
        setError("")
        setMessage("")
        setShowForm(true)
    }

    // populate the edit form
    const editForm = (option: MenuOption) => {
        setEditingOption(option)
        setName(option.name)
        setPrice(String(option.price))
        setAvailable(option.is_available)
        setError("")
        setMessage("")
        setShowForm(true)
    }

    // close and reset the form
    const cancelForm = () => {
        setShowForm(false)
        setEditingOption(null)
        setName("")
        setPrice("")
        setAvailable(true)
        setError("")
    }

    // create or update a side or extra
    const saveSides = async () => {

        if (loading || fetching || fetchError) return

        setError("")
        setMessage("")

        if (!name.trim()) {
            setError("Please enter a name.")
            return
        }

        if (!isSide && (!price.trim() || !Number.isFinite(Number(price)) || Number(price) < 0)) {
            setError("Please enter a valid price.")
            return
        }

        try {
            setLoading(true)

            const data = { name: name.trim(), price: isSide ? 0 : Number(price), is_available: available }

            if (isSide) {

                if (editingOption) {
                    await updateSide(editingOption.id, data)
                } else {
                    await createSide(data)
                }

            } else {

                if (editingOption) {
                    await updateExtra(editingOption.id, data)
                } else {
                    await createExtra(data)
                }
            }

            cancelForm()
            setMessage(`${label} saved successfully.`)

            await loadOptions()

        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    // delete a side or extra
    const deleteSidesExtras = async () => {

        if (!deletingOption || loading || fetching) return

        try {
            setLoading(true)
            setError("")
            setMessage("")

            if (isSide) {
                await deleteSide(deletingOption.id)
            } else {
                await deleteExtra(deletingOption.id)
            }

            setDeletingOption(null)
            setMessage(`${label} deleted successfully.`)

            await loadOptions()

        } catch (error) {
            setError(getErrorMessage(error))
            setDeletingOption(null)
        } finally {
            setLoading(false)
        }
    }

    // change availability
    const availability = async (id: number, value: boolean) => {

        if (loading || fetching || showForm) return

        try {
            setLoading(true)
            setError("")
            setMessage("")

            if (isSide) {
                await updateSideAvailability(id, value)
            } else {
                await updateExtraAvailability(id, value)
            }

            setMessage("Availability updated successfully.")

            await loadOptions()

        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    // filter sides or extras by name
    const filteredOptions = options.filter(option =>
        option.name.toLowerCase().includes(search.trim().toLowerCase())
    )

    return (
        <AdminPage title={`${label}s Management`} description={isSide ? "Manage sides included with restaurant meals." : "Manage additional meal options and drinks."} scrollToTop={showForm}>

            {/* loading state */}
            {fetching && <LoadingState message={`Loading ${type}...`} />}

            {/* error state */}
            {!fetching && fetchError !== "" && (
                <EmptyState icon={<OptionIcon size={42} color={Colors.primary} />} title={`Unable to Load ${label}s`} description={fetchError} buttonTitle="Try Again" onPress={loadOptions} />
            )}

            {!fetching && !fetchError && (
                <>
                    {/* search and add option */}
                    {!showForm && (
                        <View style={styles.toolbar}>
                            <View style={styles.search}>
                                <Input label={`Search ${label}s`} placeholder="Search by name..." value={search} onChangeText={setSearch} />
                            </View>

                            <Button title={`Add ${label}`} onPress={addForm} disabled={loading} />
                        </View>
                    )}

                    {message !== "" && <Text style={styles.success}>{message}</Text>}

                    {!showForm && error !== "" && <Text style={styles.error}>{error}</Text>}

                    {/* add and edit form */}
                    {showForm && (
                        <View style={styles.form}>
                            <Text style={styles.heading}>{editingOption ? `Edit ${label}` : `Add ${label}`}</Text>

                            <Input label={`${label} Name`} value={name} onChangeText={setName} />

                            {!isSide && (
                                <Input label="Price (R)" value={price} onChangeText={setPrice} keyboardType="decimal-pad" />
                            )}

                            {isSide && (
                                <Text style={styles.description}>Sides are included in the meal price.</Text>
                            )}

                            <AvailabilitySwitch available={available} onChange={setAvailable} disabled={loading} />

                            {error !== "" && <Text style={styles.error}>{error}</Text>}

                            <Button title={editingOption ? "Save Changes" : `Create ${label}`} onPress={saveSides} loading={loading} disabled={loading} />
                            <Button title="Cancel" outlined onPress={cancelForm} disabled={loading} />
                        </View>
                    )}

                    {!showForm && (
                        <>
                            <Text style={styles.heading}>All {label}s ({filteredOptions.length})</Text>

                            {/* no sides or extras available */}
                            {options.length === 0 && (
                                <EmptyState icon={<OptionIcon size={42} color={Colors.primary} />} title={`No ${label}s Yet`} description={`Add your first ${label.toLowerCase()} to start customising restaurant meals.`} buttonTitle={`Add ${label}`} onPress={addForm} />
                            )}

                            {/* no matching search results */}
                            {options.length > 0 && filteredOptions.length === 0 && (
                                <EmptyState icon={<Search size={42} color={Colors.primary} />} title={`No ${label}s Found`} description={`No ${type} match your search. Try searching for a different name.`} buttonTitle="Clear Search" onPress={() => setSearch("")} />
                            )}

                            {/* available sides or extras */}
                            {filteredOptions.length > 0 && (
                                <View style={styles.grid}>
                                    {filteredOptions.map(option => (
                                        <View key={option.id} style={{ width: width >= 1200 ? "32%" : width >= 720 ? "49%" : "100%" }}>
                                            <AdminOptionCard option={option} onEdit={() => editForm(option)} onDelete={() => setDeletingOption(option)}
                                                onAvailabilityChange={value => availability(option.id, value)} disabled={loading} />
                                        </View>
                                    ))}
                                </View>
                            )}
                        </>
                    )}
                </>
            )}

            <ConfirmDialog visible={deletingOption !== null} title={`Delete ${label}`} message={`Are you sure you want to delete ${deletingOption?.name || "this option"}?`} onConfirm={deleteSidesExtras} onCancel={() => setDeletingOption(null)} loading={loading} />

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
        maxWidth: 550,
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
    description: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary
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