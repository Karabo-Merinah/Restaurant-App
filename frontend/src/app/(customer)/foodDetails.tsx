import { View, Text } from "react-native"
import { useLocalSearchParams } from "expo-router"
import { Colors } from "@/constants/colors"

export default function FoodDetails() {

    const { id } = useLocalSearchParams()

    return (
        <View style={{ flex: 1, padding: 24 }}>
            <Text style={{ color: Colors.primary }}>Food Details</Text>
            <Text style={{ color: Colors.text }}>Item ID: {id}</Text>
        </View>
    )
}