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
            <Pressable style={styles.imageContainer} onPress={handleSelectImage}>

                {image ? (
                    <Image source={{ uri: image }} style={styles.image} />
                ) : (
                    <View style={styles.placeholder}>
                        <ImagePlus size={32} color={Colors.primary} />
                        <Text style={styles.description}>Select an image</Text>
                    </View>
                )}

            </Pressable>

            {image !== "" && (
                <Pressable onPress={handleSelectImage}>
                    <Text style={styles.link}>Change Image</Text>
                </Pressable>
            )}

        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        gap: 10
    },
    label: {
        fontFamily: Fonts.medium,
        fontSize: 14,
        color: Colors.primary
    },
    imageContainer: {
        height: 220,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        overflow: "hidden"
    },
    image: {
        width: "100%",
        height: "100%"
    },
    placeholder: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 12
    },
    description: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary
    },
    link: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.primary
    }
})