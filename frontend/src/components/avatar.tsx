import { View, Text, StyleSheet } from "react-native"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface AvatarProps {
    firstName?: string
    lastName?: string
    size?: number
    accessibilityLabel?: string
}

export const Avatar = ({ firstName = "", lastName = "", size = 64, accessibilityLabel }: AvatarProps) => {

    // get the first letter of the user's name
    const initial = (firstName.trim().charAt(0) || lastName.trim().charAt(0)).toUpperCase()

    return (
        <View accessible={Boolean(accessibilityLabel)} accessibilityLabel={accessibilityLabel} style={[styles.container, { width: size, height: size, borderRadius: size / 2 }]}>
            <Text style={[styles.initial, { fontSize: size === 42 ? 14 : 27, fontFamily: size === 42 ? Fonts.semiBold : Fonts.headingBold }]}>{initial}</Text>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.primary,
        alignItems: "center",
        justifyContent: "center"
    },
    initial: {
        color: Colors.secondary
    }
})
