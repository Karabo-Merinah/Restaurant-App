import { View, Text, Pressable, StyleSheet, Linking } from "react-native"
import { useState, useEffect } from "react"
import { Input } from "@/components/input"
import { AddressLocation } from "@/types/address"
import { searchAddresses } from "@/services/addressService"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface AddressInputProps {
    label?: string
    value: string
    onChange: (location: AddressLocation) => void
    editable?: boolean
}

export const AddressInput = ({ label = "Delivery Address", value, onChange, editable = true }: AddressInputProps) => {

    const [query, setQuery] = useState("")
    const [suggestions, setSuggestions] = useState<AddressLocation[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    // search for addresses after the customer stops typing
    useEffect(() => {
        if (!editable || query !== value || query.trim().length < 3) return

        let active = true

        const timeout = setTimeout(async () => {
            try {
                setLoading(true)
                setError("")

                const response = await searchAddresses(query.trim())

                if (active) {
                    setSuggestions(response)
                }

            } catch (error) {
                if (active) {
                    setError("Address search unavailable. You can enter your address manually.")
                }
            } finally {
                if (active) {
                    setLoading(false)
                }
            }
        }, 600)

        return () => {
            active = false
            clearTimeout(timeout)
        }
    }, [query, value, editable])

    // update the address and clear the previous coordinates
    const changeAddress = (address: string) => {
        setQuery(address)
        setSuggestions([])
        setError("")
        setLoading(false)

        onChange({
            address,
            latitude: null,
            longitude: null
        })
    }

    // select an address from the suggestions
    const selectAddress = (location: AddressLocation) => {
        onChange(location)
        setQuery("")
        setSuggestions([])
        setLoading(false)
        setError("")
    }

    return (
        <View style={styles.container}>

            <Input label={label} placeholder="Enter your delivery address" value={value} onChangeText={changeAddress} editable={editable} />

            {editable && query === value && loading && query !== "" && <Text style={styles.message}>Searching addresses...</Text>}

            {editable && query === value && error !== "" && query !== "" && <Text style={styles.message}>{error}</Text>}

            {editable && query === value && suggestions.length > 0 && query !== "" && (
                <View style={styles.suggestions}>
                    {suggestions.map((location, index) => (
                        <Pressable key={`${location.address}-${index}`} style={styles.suggestion} onPress={() => selectAddress(location)}>
                            <Text style={styles.address}>{location.address}</Text>
                        </Pressable>
                    ))}

                    <View style={styles.attribution}>
                        <Text style={styles.credit} onPress={() => Linking.openURL("https://www.geoapify.com/")}>Powered by Geoapify</Text>
                        <Text style={styles.credit} onPress={() => Linking.openURL("https://www.openstreetmap.org/copyright")}>© OpenStreetMap contributors</Text>
                    </View>
                </View>
            )}

        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        gap: 8
    },
    suggestions: {
        backgroundColor: Colors.background,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        overflow: "hidden"
    },
    suggestion: {
        padding: 14,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border
    },
    address: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.text
    },
    message: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.textSecondary
    },
    attribution: {
        padding: 10,
        gap: 4
    },
    credit: {
        fontFamily: Fonts.regular,
        fontSize: 10,
        color: Colors.textSecondary
    }
})
