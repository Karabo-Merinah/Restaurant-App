import { View, Text } from "react-native"
import { useLocalSearchParams } from "expo-router"
import { Colors } from "@/constants/colors"

export default function Payment() {

    const { orderId } = useLocalSearchParams()

    return (
        <View style={{ flex: 1, padding: 24 }}>
            <Text style={{ color: Colors.primary }}>Payment</Text>
            <Text style={{ color: Colors.text }}>Order ID: {orderId}</Text>
            <Text style={{ color: Colors.text }}>Payment integration pending</Text>
        </View>
    )
}