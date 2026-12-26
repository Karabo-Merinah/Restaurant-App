import { View, Text, Image, Pressable, StyleSheet } from "react-native"
import * as ImagePicker from "expo-image-picker"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface ImagePickerProps {
    image: string
    onSelect: (image: ImagePicker.ImagePickerAsset) => void
}

export const AdminImagePicker = ({ image, onSelect }: ImagePickerProps) => {

    // select an image from the device
    const handleSelectImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            quality: 0.8
        })

        if (!result.canceled) {
            onSelect(result.assets[0])
        }
    }

    return (
        <View style={styles.container}>
            <Text style={styles.label}>Image</Text>

            <Pressable style={styles.imageContainer} onPress={handleSelectImage} accessibilityRole="button" accessibilityLabel={image ? "Change image" : "Select an image"}>
                {image ? (
                    <Image source={{ uri: image }} style={styles.image} resizeMode="cover" />
                ) : (
                    <View style={styles.placeholder}>
                        <Text style={styles.link}>Select an image</Text>
                    </View>
                )}
            </Pressable>

            {image !== "" && (
                <Pressable style={styles.changeButton} onPress={handleSelectImage} accessibilityRole="button">
                    <Text style={styles.link}>Change Image</Text>
                </Pressable>
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        gap: 8
    },
    label: {
        fontFamily: Fonts.medium,
        fontSize: 14,
        color: Colors.primary
    },
    imageContainer: {
        backgroundColor: "#1D1D1D",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        overflow: "hidden"
    },
    pressed: {
        opacity: 0.8
    },
    image: {
        width: "100%",
        height: 220,
        backgroundColor: Colors.border
    },
    placeholder: {
        minHeight: 180,
        alignItems: "center",
        justifyContent: "center"
    },
    changeButton: {
        minHeight: 44,
        alignSelf: "flex-start",
        justifyContent: "center"
    },
    link: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.primary
    }
})
