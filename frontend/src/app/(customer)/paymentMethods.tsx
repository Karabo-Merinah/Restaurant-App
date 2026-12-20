import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native"
import { useState, useCallback, useEffect } from "react"
import { useRouter, useFocusEffect, useLocalSearchParams } from "expo-router"
import { ArrowLeft, Pencil, Trash2, CreditCard } from "lucide-react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"
import { Button } from "@/components/button"
import { Input } from "@/components/input"
import { EmptyState } from "@/components/emptyState"
import { LoadingState } from "@/components/loadingState"
import { RequireAuth } from "@/components/auth/requireAuth"
import { PaymentMethod, PaymentMethodDetails } from "@/types/paymentMethod"
import { getPaymentMethods, addPaymentMethod, updatePaymentMethod, deletePaymentMethod, setDefaultPaymentMethod } from "@/services/paymentMethodService"
import { getErrorMessage } from "@/utils/errorHandler"

const initialForm: PaymentMethodDetails = {
    cardholder_name: "",
    card_type: "Visa",
    last_four_digits: "",
    expiry_month: 0,
    expiry_year: 0
}

function PaymentMethodsContent() {

    const router = useRouter()
    const { setup, redirect } = useLocalSearchParams()

    const [methods, setMethods] = useState<PaymentMethod[]>([])
    const [form, setForm] = useState(initialForm)
    const [showForm, setShowForm] = useState(false)
    const [editingId, setEditingId] = useState<number | null>(null)
    const [loading, setLoading] = useState(false)
    const [fetching, setFetching] = useState(true)
    const [error, setError] = useState("")
    const [fetchError, setFetchError] = useState("")

    const isSetup = setup === "true"

    // open the form when payment setup is requested
    useEffect(() => {
        if (isSetup) {
            setShowForm(true)
        }
    }, [isSetup])

    // get saved payment methods
    const loadMethods = async () => {
        try {
            setFetching(true)
            setFetchError("")

            const response = await getPaymentMethods()
            setMethods(response)

        } catch (error) {
            setFetchError(getErrorMessage(error))
        } finally {
            setFetching(false)
        }
    }

    useFocusEffect(
        useCallback(() => {
            loadMethods()
        }, [])
    )

    // open the form for a new payment method
    const addPayment = () => {
        setForm(initialForm)
        setEditingId(null)
        setError("")
        setShowForm(true)
    }

    // populate the form with existing details
    const editPayment = (method: PaymentMethod) => {
        setForm({
            cardholder_name: method.cardholder_name,
            card_type: method.card_type,
            last_four_digits: method.last_four_digits,
            expiry_month: method.expiry_month,
            expiry_year: method.expiry_year
        })

        setEditingId(method.id)
        setError("")
        setShowForm(true)
    }

    // close the payment method form
    const cancelForm = () => {
        setShowForm(false)
        setEditingId(null)
        setForm(initialForm)
        setError("")
    }

    // add or update payment method details
    const savemethod = async () => {

        if (loading) return

        setError("")

        if (!form.cardholder_name.trim() || !form.last_four_digits || !form.expiry_month || !form.expiry_year) {
            setError("Please complete all fields.")
            return
        }

        if (form.last_four_digits.length !== 4) {
            setError("Please enter exactly four digits.")
            return
        }

        if (form.expiry_month < 1 || form.expiry_month > 12) {
            setError("Please enter a valid expiry month.")
            return
        }

        try {
            setLoading(true)

            if (editingId) {
                await updatePaymentMethod(editingId, form)
            } else {
                await addPaymentMethod(form)
            }
            cancelForm()

            if (isSetup) {
                if (redirect === "checkout") {
                    router.replace("/checkout")
                } else {
                    router.replace("/home")
                }
                return
            }

            await loadMethods()

        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    // remove a payment method
    const deletePayment = async (id: number) => {

        if (loading) return
        try {
            setLoading(true)
            setError("")

            await deletePaymentMethod(id)
            await loadMethods()

        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    // set a payment method as default
    const setDefaultMethod = async (id: number) => {

        if (loading) return
        try {
            setLoading(true)
            setError("")

            await setDefaultPaymentMethod(id)
            await loadMethods()

        } catch (error) {
            setError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <View style={styles.content}>

                <Pressable style={styles.backButton} accessibilityRole="button" onPress={() => {
                    if (isSetup && redirect === "checkout") {
                        router.replace("/checkout")
                    } else if (router.canGoBack()) {
                        router.back()
                    } else {
                        router.replace("/profile")
                    }
                }}>
                    <ArrowLeft size={20} color={Colors.primary} />
                    <Text style={styles.link}>Back</Text>
                </Pressable>

                {/* page heading */}
                <View style={styles.header}>
                    <Text style={styles.heading}>{isSetup ? "Set Up Payment Method" : "Payment Methods"}</Text>
                </View>

                {/* loading state */}
                {fetching && <LoadingState message="Loading payment methods..." />}

                {/* error state */}
                {!fetching && fetchError !== "" && (
                    <EmptyState icon={<CreditCard size={42} color={Colors.primary} />} title="Unable to Load Payment Methods" description={fetchError} buttonTitle="Try Again" onPress={loadMethods} />
                )}

                {/* no saved payment methods */}
                {!fetching && !fetchError && methods.length === 0 && !showForm && (
                    <EmptyState icon={<CreditCard size={42} color={Colors.primary} />} title="No Payment Methods" description="Add a payment method to get started." buttonTitle="Add Payment Method" onPress={addPayment} />
                )}

                {/* saved payment methods */}
                {!fetching && !fetchError && !showForm && methods.map(method => (
                    <View key={method.id} style={styles.card}>
                        <View style={styles.cardHeader}>
                            <CreditCard size={30} color={Colors.primary} />
                            <View style={styles.cardDetails}>
                                <Text style={styles.cardNumber}>{method.card_type} •••• {method.last_four_digits}</Text>
                                <Text style={styles.description}>{method.cardholder_name}</Text>
                                <Text style={styles.description}>Expires {String(method.expiry_month).padStart(2, "0")}/{method.expiry_year}</Text>
                            </View>
                        </View>

                        <View style={styles.cardFooter}>
                            {method.is_default ? (
                                <Text style={styles.link}>Default card</Text>
                            ) : (
                                <Pressable style={styles.defaultButton} disabled={loading} onPress={() => setDefaultMethod(method.id)} accessibilityRole="button">
                                    <Text style={styles.link}>Set as default</Text>
                                </Pressable>
                            )}
                            <View style={styles.actions}>
                                <Pressable style={styles.action} disabled={loading} onPress={() => editPayment(method)} accessibilityRole="button" accessibilityLabel="Edit payment method">
                                    <Pencil size={18} color={Colors.primary} />
                                </Pressable>
                                <Pressable style={styles.action} disabled={loading} onPress={() => deletePayment(method.id)} accessibilityRole="button" accessibilityLabel="Remove payment method">
                                    <Trash2 size={18} color={Colors.error} />
                                </Pressable>
                            </View>
                        </View>
                    </View>
                ))}

                {!fetching && !fetchError && methods.length > 0 && !showForm && (
                    <Button title="Add Payment Method" onPress={addPayment} disabled={loading} />
                )}

                {/* add or edit payment method form */}
                {!fetching && !fetchError && showForm && (
                    <View style={styles.form}>

                        <Text style={styles.sectionTitle}>{editingId ? "Edit Payment Method" : "Add Payment Method"}</Text>
                        <Text style={styles.description}>Save your card details for reference. Payment is completed separately.</Text>

                        <Input label="Cardholder Name" placeholder="Name on card" value={form.cardholder_name} onChangeText={value => setForm({ ...form, cardholder_name: value })} />

                        <Text style={styles.label}>Card Type</Text>

                        <View style={styles.cardTypes}>
                            {["Visa", "Mastercard"].map(type => (
                                <Pressable key={type} style={[styles.cardType, form.card_type === type && styles.selectedType]} onPress={() => setForm({ ...form, card_type: type })} accessibilityRole="radio" accessibilityState={{ checked: form.card_type === type }} disabled={loading}>
                                    <Text style={[styles.cardTypeText, form.card_type === type && styles.selectedTypeText]}>{type}</Text>
                                </Pressable>
                            ))}
                        </View>

                        <Input label="Last Four Digits" placeholder="1234" keyboardType="number-pad" maxLength={4} value={form.last_four_digits} onChangeText={value => setForm({ ...form, last_four_digits: value })} />

                        <View style={styles.expiryRow}>
                            <View style={styles.expiryInput}>
                                <Input label="Expiry Month" placeholder="MM" keyboardType="number-pad" maxLength={2} value={form.expiry_month ? String(form.expiry_month) : ""} onChangeText={value => setForm({ ...form, expiry_month: Number(value) })} />
                            </View>

                            <View style={styles.expiryInput}>
                                <Input label="Expiry Year" placeholder="YYYY" keyboardType="number-pad" maxLength={4} value={form.expiry_year ? String(form.expiry_year) : ""} onChangeText={value => setForm({ ...form, expiry_year: Number(value) })} />
                            </View>
                        </View>

                        {error !== "" && <Text style={styles.error}>{error}</Text>}

                        <Button title="Save Payment Method" onPress={savemethod} loading={loading} disabled={loading} />
                        <Button title="Cancel" outlined onPress={cancelForm} disabled={loading} />

                    </View>
                )}

                {!showForm && error !== "" && <Text style={styles.error}>{error}</Text>}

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
        maxWidth: 750,
        alignSelf: "center",
        padding: 16,
        gap: 20
    },
    backButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        minHeight: 44,
        alignSelf: "flex-start"
    },
    header: {
        gap: 8
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 34,
        color: Colors.primary
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary
    },
    link: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.primary
    },
    card: {
        backgroundColor: "#1D1D1D",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        padding: 16,
        gap: 12
    },
    cardHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: 14
    },
    cardDetails: {
        flex: 1,
        minWidth: 0,
        gap: 5
    },
    cardNumber: {
        fontFamily: Fonts.medium,
        fontSize: 15,
        color: Colors.text
    },
    cardFooter: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 8,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        paddingTop: 4
    },
    defaultButton: {
        minHeight: 44,
        justifyContent: "center"
    },
    actions: {
        flexDirection: "row",
        alignItems: "center",
        marginLeft: "auto"
    },
    action: {
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center"
    },
    form: {
        backgroundColor: "#1D1D1D",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        padding: 18,
        gap: 16
    },
    sectionTitle: {
        fontFamily: Fonts.headingBold,
        fontSize: 23,
        color: Colors.primary
    },
    label: {
        fontFamily: Fonts.medium,
        fontSize: 14,
        color: Colors.primary
    },
    cardTypes: {
        flexDirection: "row",
        gap: 12
    },
    cardType: {
        flex: 1,
        padding: 12,
        minHeight: 44,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        alignItems: "center",
        justifyContent: "center"
    },
    selectedType: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary
    },
    cardTypeText: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.text
    },
    selectedTypeText: {
        color: Colors.secondary
    },
    expiryRow: {
        flexDirection: "row",
        gap: 14
    },
    expiryInput: {
        flex: 1
    },
    error: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.error
    }
})

export default function PaymentMethods() {
    return (
        <RequireAuth>
            <PaymentMethodsContent />
        </RequireAuth>
    )
}