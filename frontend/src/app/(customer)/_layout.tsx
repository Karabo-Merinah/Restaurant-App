import { View, StyleSheet, useWindowDimensions } from "react-native"
import { useState, useEffect } from "react"
import { SafeAreaView } from "react-native-safe-area-context"
import { Slot } from "expo-router"
import { Header } from "@/components/customer/header"
import { BottomNavigation } from "@/components/customer/bottomNavigation"
import { TopNavigation } from "@/components/customer/topNavigation"
import { Colors } from "@/constants/colors"

export default function CustomerLayout() {

    const { width } = useWindowDimensions()
    const [ready, setReady] = useState(false)

    useEffect(() => {
        setReady(true)
    }, [])

    if (!ready) {
        return null
    }

    const isDesktop = width >= 1000

    return (
        <SafeAreaView style={styles.container}>

            {isDesktop ? <TopNavigation /> : <Header />}
            <View style={styles.content}>
                <Slot />
            </View>

            {!isDesktop && <BottomNavigation />}

        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background
    },
    content: {
        flex: 1
    }
})