import { View, Text, Pressable, StyleSheet, useWindowDimensions } from "react-native"
import { Menu } from "lucide-react-native"
import { useSelector } from "react-redux"
import { RootState } from "@/store/store"
import { Colors } from "@/constants/colors"
import { Avatar } from "@/components/avatar"
import { Fonts } from "@/constants/fonts"

interface AdminHeaderProps {
    isDesktop: boolean
    onOpenMenu: () => void
}

export const AdminHeader = ({ isDesktop, onOpenMenu }: AdminHeaderProps) => {

    const { width } = useWindowDimensions()
    const user = useSelector((state: RootState) => state.auth.user)

    const showDetails = width >= 480

    return (
        <View style={styles.container}>
            <View style={styles.left}>
                {!isDesktop && (
                    <Pressable style={({ pressed }) => [styles.menuButton, pressed && styles.pressed]} onPress={onOpenMenu} accessibilityRole="button" accessibilityLabel="Open navigation menu">
                        <Menu size={24} color={Colors.primary} />
                    </Pressable>
                )}
                <Text style={styles.heading}>Admin Portal</Text>
            </View>

            <View style={styles.profile}>
                {showDetails && (
                    <View style={styles.details}>
                        <Text style={styles.name} numberOfLines={1}>{user?.first_name} {user?.last_name}</Text>
                        <Text style={styles.role}>Administrator</Text>
                    </View>
                )}
                <Avatar firstName={user?.first_name} lastName={user?.last_name} size={42} accessibilityLabel={`${user?.first_name || ""} ${user?.last_name || ""}, Administrator`} />
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        minHeight: 72,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingVertical: 12,
        backgroundColor: Colors.background,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
        gap: 12
    },
    left: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8
    },
    menuButton: {
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center"
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 20,
        color: Colors.primary
    },
    profile: {
        flexShrink: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 12
    },
    details: {
        flexShrink: 1,
        alignItems: "flex-end",
        gap: 3
    },
    name: {
        fontFamily: Fonts.medium,
        fontSize: 12,
        color: Colors.text
    },
    role: {
        fontFamily: Fonts.regular,
        fontSize: 11,
        color: Colors.textSecondary
    },
    pressed: {
        opacity: 0.7
    }
})
