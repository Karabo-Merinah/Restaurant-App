import { View, Text, Pressable, StyleSheet, useWindowDimensions } from "react-native"
import { useState, useCallback } from "react"
import { useRouter, useLocalSearchParams, useFocusEffect } from "expo-router"
import { ArrowLeft, Check, Plus } from "lucide-react-native"
import { AdminPage } from "@/components/admin/adminPage"
import { MenuItem } from "@/types/menuItem"
import { MenuOption } from "@/types/menuOption"
import { getMenuItemById } from "@/services/menuService"
import { getSides } from "@/services/sideService"
import { getExtras } from "@/services/extraService"
import { getAdminMenuItemOptions, assignSideToMenuItem, removeSideFromMenuItem, assignExtraToMenuItem, removeExtraFromMenuItem } from "@/services/menuService"
import { getErrorMessage } from "@/utils/errorHandler"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

export default function ManageMenuOptions() {

    const router = useRouter()
    const { id } = useLocalSearchParams()
    const { width } = useWindowDimensions()

    const [menuItem, setMenuItem] = useState<MenuItem | null>(null)

    const [sides, setSides] = useState<MenuOption[]>([])
    const [extras, setExtras] = useState<MenuOption[]>([])

    const [assignedSides, setAssignedSides] = useState<number[]>([])
    const [assignedExtras, setAssignedExtras] = useState<number[]>([])

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [message, setMessage] = useState("")

    // get menu item and its assigned options
    const loadData = async () => {
        try {
            setLoading(true)
            setError("")

            const menuResponse = await getMenuItemById(Number(id))
            const sideResponse = await getSides()
            const extraResponse = await getExtras()
            const optionResponse = await getAdminMenuItemOptions(Number(id))

            setMenuItem(menuResponse.menu_item)
            setSides(sideResponse.sides)
            setExtras(extraResponse.extras)

            setAssignedSides(optionResponse.sides.map((side: MenuOption) => side.id))
            setAssignedExtras(optionResponse.extras.map((extra: MenuOption) => extra.id))

        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    useFocusEffect(
        useCallback(() => {
            if (id) {
                loadData()
            }
        }, [id])
    )

    // assign or remove a side
    const handleSide = async (sideId: number) => {

        if (!menuItem || loading) return

        try {
            setLoading(true)
            setError("")
            setMessage("")

            if (assignedSides.includes(sideId)) {

                await removeSideFromMenuItem(menuItem.id, sideId)

                setAssignedSides(previous => previous.filter(id => id !== sideId))

                setMessage("Side removed successfully.")

            } else {

                await assignSideToMenuItem(menuItem.id, sideId)

                setAssignedSides(previous => [...previous, sideId])

                setMessage("Side assigned successfully.")
            }

        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    // assign or remove an extra
    const handleExtra = async (extraId: number) => {

        if (!menuItem || loading) return

        try {
            setLoading(true)
            setError("")
            setMessage("")

            if (assignedExtras.includes(extraId)) {

                await removeExtraFromMenuItem(menuItem.id, extraId)

                setAssignedExtras(previous => previous.filter(id => id !== extraId))

                setMessage("Extra removed successfully.")

            } else {

                await assignExtraToMenuItem(menuItem.id, extraId)

                setAssignedExtras(previous => [...previous, extraId])

                setMessage("Extra assigned successfully.")
            }

        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    return (
        <AdminPage title="Manage Meal Options" description="Assign sides and extras to the selected menu item.">

            <Pressable style={styles.backButton} onPress={() => router.replace("/manageMenu")}>
                <ArrowLeft size={20} color={Colors.primary} />
                <Text style={styles.link}>Back to Menu Management</Text>
            </Pressable>

            <Text style={styles.heading}>{menuItem?.name}</Text>

            {error !== "" && <Text style={styles.error}>{error}</Text>}

            {message !== "" && <Text style={styles.success}>{message}</Text>}

            <View style={[styles.layout, width >= 1200 && styles.desktopLayout]}>

                {/* assign sides */}
                <View style={styles.section}>

                    <Text style={styles.sectionTitle}>Sides</Text>

                    <Text style={styles.description}>
                        Select the sides customers can choose with this meal.
                    </Text>

                    <Text style={styles.description}>
                        Assigned: {assignedSides.length}
                    </Text>

                    {sides.map(side => {

                        const selected = assignedSides.includes(side.id)

                        return (
                            <Pressable key={side.id} style={[styles.option, selected && styles.selectedOption]} onPress={() => handleSide(side.id)} disabled={loading || !menuItem}>

                                <View style={styles.optionDetails}>

                                    <Text style={styles.optionName}>{side.name}</Text>

                                    <Text style={styles.description}>
                                        {side.is_available ? "Included" : "Unavailable"}
                                    </Text>

                                </View>

                                {selected ? (
                                    <Check size={22} color={Colors.primary} />
                                ) : (
                                    <Plus size={22} color={Colors.textSecondary} />
                                )}

                            </Pressable>
                        )
                    })}

                </View>

                {/* assign extras */}
                <View style={styles.section}>

                    <Text style={styles.sectionTitle}>Extras</Text>

                    <Text style={styles.description}>
                        Select additional options and drinks for this meal.
                    </Text>

                    <Text style={styles.description}>
                        Assigned: {assignedExtras.length}
                    </Text>

                    {extras.map(extra => {

                        const selected = assignedExtras.includes(extra.id)

                        return (
                            <Pressable key={extra.id} style={[styles.option, selected && styles.selectedOption]} onPress={() => handleExtra(extra.id)} disabled={loading || !menuItem}>

                                <View style={styles.optionDetails}>

                                    <Text style={styles.optionName}>{extra.name}</Text>

                                    <Text style={styles.description}>
                                        {extra.is_available ? `R${Number(extra.price).toFixed(2)}` : "Unavailable"}
                                    </Text>

                                </View>

                                {selected ? (
                                    <Check size={22} color={Colors.primary} />
                                ) : (
                                    <Plus size={22} color={Colors.textSecondary} />
                                )}

                            </Pressable>
                        )
                    })}

                </View>

            </View>

        </AdminPage>
    )
}

const styles = StyleSheet.create({
    backButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10
    },
    link: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.primary
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 28,
        color: Colors.primary
    },
    layout: {
        gap: 24
    },
    desktopLayout: {
        flexDirection: "row",
        alignItems: "flex-start"
    },
    section: {
        flex: 1,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        padding: 20,
        gap: 16
    },
    sectionTitle: {
        fontFamily: Fonts.headingBold,
        fontSize: 24,
        color: Colors.primary
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.textSecondary
    },
    option: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 4,
        padding: 14,
        gap: 12
    },
    selectedOption: {
        borderColor: Colors.primary
    },
    optionDetails: {
        flex: 1,
        gap: 5
    },
    optionName: {
        fontFamily: Fonts.medium,
        fontSize: 14,
        color: Colors.text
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