import { View, Text } from "react-native"
import { Colors } from "@/constants/colors"

export default function PaymentMethods() {
    return (
        <View style={{ flex: 1, padding: 24 }}>
            <Text style={{ color: Colors.primary }}>Payment Methods</Text>
        </View>
    )
}