import { View, Text, Pressable, StyleSheet } from "react-native"
import { Menu } from "lucide-react-native"
import { useSelector } from "react-redux"
import { RootState } from "@/store/store"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface AdminHeaderProps {
    isDesktop: boolean
    onOpenMenu: () => void
}

export const AdminHeader = ({ isDesktop, onOpenMenu }: AdminHeaderProps) => {

    const user = useSelector((state: RootState) => state.auth.user)

    return (
        <View style={styles.container}>
            <View style={styles.left}>
                {!isDesktop && (
                    <Pressable onPress={onOpenMenu}>
                        <Menu size={26} color={Colors.primary} />
                    </Pressable>
                )}
                <Text style={styles.heading}>Admin Portal</Text>
            </View>
            <View style={styles.profile}>
                <View style={styles.details}>
                    <Text style={styles.name}>{user?.first_name} {user?.last_name}</Text>
                    <Text style={styles.role}>Administrator</Text>
                </View>
                <View style={styles.avatar}>
                    <Text style={styles.initials}>
                        {user?.first_name.charAt(0).toUpperCase()}{user?.last_name.charAt(0).toUpperCase()}
                    </Text>
                </View>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 24,
        paddingVertical: 18,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border
    },
    left: {
        flexDirection: "row",
        alignItems: "center",
        gap: 14
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 20,
        color: Colors.primary
    },
    profile: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12
    },
    details: {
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
        fontSize: 10,
        color: Colors.textSecondary
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.primary,
        alignItems: "center",
        justifyContent: "center"
    },
    initials: {
        fontFamily: Fonts.semiBold,
        fontSize: 14,
        color: Colors.secondary
    }
})