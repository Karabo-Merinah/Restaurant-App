import { Platform } from "react-native"
import { ImagePickerAsset } from "expo-image-picker"

export const appendImage = (formData: FormData, image: ImagePickerAsset) => {

    // attach the selected image on web
    if (Platform.OS === "web" && image.file) {
        formData.append("image", image.file)
        return
    }

    // attach the selected image on mobile
    formData.append("image", {uri: image.uri,name: image.fileName || "image.jpg",type: image.mimeType || "image/jpeg"} as any)
}