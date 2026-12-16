import { View, Text, StyleSheet, useWindowDimensions } from "react-native"
import { useState, useCallback } from "react"
import { useFocusEffect } from "expo-router"
import { AdminPage } from "@/components/admin/adminPage"
import { AdminOptionCard } from "@/components/admin/adminOptionCard"
import { AvailabilitySwitch } from "@/components/admin/availabilitySwitch"
import { ConfirmDialog } from "@/components/admin/confirmDialog"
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
    const [error, setError] = useState("")
    const [message, setMessage] = useState("")

    // get sides or extras
    const loadOptions = async () => {
        try {
            setError("")
            if (isSide) {
                const response = await getSides()
                setOptions(response.sides)
            } else {
                const response = await getExtras()
                setOptions(response.extras)
            }

        } catch (error) {
            setError(getErrorMessage(error))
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

    // create or update a side or extra
    const saveSides = async () => {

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

            setShowForm(false)
            setEditingOption(null)

            await loadOptions()

            setMessage(`${label} saved successfully.`)

        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    // delete a side or extra
    const deleteSidesExtras = async () => {

        if (!deletingOption) return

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

            await loadOptions()

            setMessage(`${label} deleted successfully.`)

        } catch (error) {
            setError(getErrorMessage(error))
            setDeletingOption(null)
        } finally {
            setLoading(false)
        }
    }

    // change availability
    const availability = async (id: number, value: boolean) => {
        try {
            setLoading(true)
            setError("")
            setMessage("")

            if (isSide) {
                await updateSideAvailability(id, value)
            } else {
                await updateExtraAvailability(id, value)
            }
            await loadOptions()
            setMessage("Availability updated successfully.")

        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    const filteredOptions = options.filter(option =>
        option.name.toLowerCase().includes(search.trim().toLowerCase())
    )

    return (
        <AdminPage title={`${label}s Management`} description={isSide ? "Manage sides included with restaurant meals." : "Manage additional meal options and drinks."}>

            <View style={styles.toolbar}>
                <View style={styles.search}>
                    <Input label={`Search ${label}s`} placeholder="Search by name..." value={search} onChangeText={setSearch} />
                </View>
                <Button title={`Add ${label}`} onPress={addForm } disabled={loading || showForm} />
            </View>
            {error !== "" && <Text style={styles.error}>{error}</Text>}

            {message !== "" && <Text style={styles.success}>{message}</Text>}

            {showForm && (
                <View style={styles.form}>
                    <Text style={styles.heading}>
                        {editingOption ? `Edit ${label}` : `Add ${label}`}
                    </Text>
                    <Input label={`${label} Name`} value={name} onChangeText={setName} />
                    {!isSide && (
                        <Input label="Price (R)" value={price} onChangeText={setPrice} keyboardType="decimal-pad" />
                    )}
                    {isSide && (
                        <Text style={styles.description}>Sides are included in the meal price.</Text>
                    )}

                    <AvailabilitySwitch available={available} onChange={setAvailable} disabled={loading} />
                    <Button title={editingOption ? "Save Changes" : `Create ${label}`} onPress={saveSides} loading={loading} disabled={loading} />
                    <Button title="Cancel" outlined onPress={() => setShowForm(false)} disabled={loading} />

                </View>
            )}

            <Text style={styles.heading}>
                All {label}s ({filteredOptions.length})
            </Text>

            <View style={styles.grid}>

                {filteredOptions.map(option => (
                    <View key={option.id} style={{ width: width >= 1200 ? "32%" : width >= 600 ? "49%" : "100%" }}>
                        <AdminOptionCard option={option} onEdit={() => editForm(option)} onDelete={() => setDeletingOption(option)} onAvailabilityChange={value => availability(option.id, value)} disabled={loading || showForm} />
                    </View>
                ))}
            </View>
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
        width: "100%",
        maxWidth: 550,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        padding: 20,
        gap: 18
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 24,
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
        rowGap: 20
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