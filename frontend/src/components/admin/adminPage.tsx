import { View, Text, ScrollView, StyleSheet, useWindowDimensions } from "react-native"
import { ReactNode, useRef, useEffect, ComponentRef } from "react"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface AdminPageProps {
    title: string
    description: string
    children: ReactNode
    scrollToTop?: boolean
}

export const AdminPage = ({ title, description, children, scrollToTop }: AdminPageProps) => {

    const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null)
    const { width } = useWindowDimensions()
    const isDesktop = width >= 1200

    // scroll to the top when the form opens
    useEffect(() => {
        if (scrollToTop) {
            scrollRef.current?.scrollTo({ y: 0, animated: true })
        }
    }, [scrollToTop])

    return (
        <ScrollView ref={scrollRef} style={styles.container} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <View style={[styles.content, isDesktop && styles.desktopContent]}>
                <View style={styles.header}>
                    <Text style={[styles.heading, isDesktop && styles.desktopHeading]}>{title}</Text>
                    {description !== "" && <Text style={styles.description}>{description}</Text>}
                </View>
                {children}
            </View>
        </ScrollView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background
    },
    content: {
        width: "100%",
        maxWidth: 1600,
        alignSelf: "center",
        padding: 16,
        gap: 24
    },
    desktopContent: {
        padding: 32
    },
    header: {
        gap: 6
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 34,
        color: Colors.primary
    },
    desktopHeading: {
        fontSize: 42
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary,
        lineHeight: 21
    }
})
