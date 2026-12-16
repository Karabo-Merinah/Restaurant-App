import { View, Text } from "react-native"
import { Colors } from "@/constants/colors"

export default function Home() {
    return (
        <View style={{ flex: 1, padding: 24 }}>
            <Text style={{ color: Colors.primary }}>Home</Text>
        </View>
    )
}