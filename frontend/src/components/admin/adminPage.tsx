import { View, Text, ScrollView, StyleSheet } from "react-native"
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

    // scroll to the top when the form opens
    useEffect(() => {
        if (scrollToTop) {
            scrollRef.current?.scrollTo({ y: 0, animated: true })
        }
    }, [scrollToTop])

    return (
        <ScrollView ref={scrollRef} style={styles.container} showsVerticalScrollIndicator={false}>
            <View style={styles.content}>
                <View style={styles.header}>
                    <Text style={styles.heading}>{title}</Text>
                    <Text style={styles.description}>{description}</Text>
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
        padding: 24,
        gap: 24
    },
    header: {
        gap: 8
    },
    heading: {
        fontFamily: Fonts.headingBold,
        fontSize: 36,
        color: Colors.primary
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary
    }
})