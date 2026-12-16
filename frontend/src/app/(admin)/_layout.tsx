import { View, Modal, Pressable, StyleSheet, useWindowDimensions } from "react-native"
import { useState, useEffect } from "react"
import { Slot, Redirect } from "expo-router"
import { useSelector } from "react-redux"
import { SafeAreaView } from "react-native-safe-area-context"
import { RootState } from "@/store/store"
import { AdminSidebar } from "@/components/admin/adminSidebar"
import { AdminHeader } from "@/components/admin/adminHeader"
import { Colors } from "@/constants/colors"

export default function AdminLayout() {

    const user = useSelector((state: RootState) => state.auth.user)
    const { width } = useWindowDimensions()

    const [showSidebar, setShowSidebar] = useState(false)
    const [ready, setReady] = useState(false)

    const isDesktop = width >= 1000

    useEffect(() => {
        setReady(true)
    }, [])

    if (!ready) return null
    // protect admin pages
    if (!user) {
        return <Redirect href="/login" />
    }

    if (user.role !== "admin") {
        return <Redirect href="/home" />
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.layout}>
                {isDesktop && (
                    <View style={styles.sidebar}>
                        <AdminSidebar />
                    </View>
                )}
                <View style={styles.main}>
                    <AdminHeader isDesktop={isDesktop} onOpenMenu={() => setShowSidebar(true)} />
                    <View style={styles.content}>
                        <Slot />
                    </View>
                </View>
            </View>
            {/* mobile sidebar */}
            <Modal visible={showSidebar && !isDesktop} transparent animationType="fade" onRequestClose={() => setShowSidebar(false)}>
                <View style={styles.overlay}>
                    <View style={styles.mobileSidebar}>
                        <AdminSidebar onClose={() => setShowSidebar(false)} />
                    </View>
                    <Pressable style={styles.closeArea} onPress={() => setShowSidebar(false)} />
                </View>
            </Modal>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background
    },
    layout: {
        flex: 1,
        flexDirection: "row"
    },
    sidebar: {
        width: 260
    },
    main: {
        flex: 1
    },
    content: {
        flex: 1
    },
    overlay: {
        flex: 1,
        flexDirection: "row",
        backgroundColor: "rgba(0,0,0,0.6)"
    },
    mobileSidebar: {
        width: 260,
        backgroundColor: Colors.background
    },
    closeArea: {
        flex: 1
    }
})