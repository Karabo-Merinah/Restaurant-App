import { ReactNode } from "react"
import { View, Text, Image, StyleSheet, ImageSourcePropType } from "react-native"
import { Button } from "@/components/button"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface EmptyStateProps {
    title: string
    description: string
    buttonTitle?: string
    onPress?: () => void
    image?: ImageSourcePropType
    icon?: ReactNode
}

export const EmptyState = ({ title, description, buttonTitle, onPress, image }: EmptyStateProps) => {
    return (
        <View style={styles.container}>
            {image && <Image source={image} style={styles.image} resizeMode="contain" />}

            <Text style={styles.title}>{title}</Text>

            <Text style={styles.description}>{description}</Text>

            {buttonTitle && onPress && (
                <View style={styles.buttonContainer}>
                    <Button title={buttonTitle} onPress={onPress} />
                </View>
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "transparent",
        paddingVertical: 36,
        paddingHorizontal: 24,
        gap: 14
    },
    image: {
        width: 120,
        height: 120,
        marginBottom: 4
    },
    title: {
        fontFamily: Fonts.headingBold,
        fontSize: 24,
        color: Colors.primary,
        textAlign: "center"
    },
    description: {
        maxWidth: 420,
        fontFamily: Fonts.regular,
        fontSize: 13,
        lineHeight: 21,
        color: Colors.textSecondary,
        textAlign: "center"
    },
    buttonContainer: {
        width: 190,
        marginTop: 8
    }
})
