import { View, Text, Image, Pressable, StyleSheet } from "react-native"
import * as ImagePicker from "expo-image-picker"
import { ImagePlus } from "lucide-react-native"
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
            <Pressable style={({ pressed }) => [styles.imageContainer, pressed && styles.pressed]} onPress={handleSelectImage} accessibilityRole="button" accessibilityLabel={image ? "Change image" : "Select an image"}>
                {image ? (
                    <>
                        <Image source={{ uri: image }} style={styles.image} resizeMode="cover" />
                        <View style={styles.changeImage}>
                            <ImagePlus size={18} color={Colors.primary} />
                            <Text style={styles.link}>Change Image</Text>
                        </View>
                    </>
                ) : (
                    <View style={styles.placeholder}>
                        <ImagePlus size={30} color={Colors.primary} />
                        <Text style={styles.link}>Select an image</Text>
                    </View>
                )}
            </Pressable>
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
        justifyContent: "center",
        gap: 12,
        padding: 16
    },
    changeImage: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        minHeight: 48,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        gap: 8
    },
    link: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.primary
    }
})
