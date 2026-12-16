import { View, Text } from "react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

export default function ManageRestaurant() {
    return (
        <View style={{ flex: 1, padding: 24 }}>
            <Text style={{ fontFamily: Fonts.headingBold, fontSize: 32, color: Colors.primary }}>
                Manage Restaurant
            </Text>
        </View>
    )
}