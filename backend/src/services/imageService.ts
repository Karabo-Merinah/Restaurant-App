import cloudinary from "../config/cloudinary"

// upload image
export const uploadImage = async (file: Express.Multer.File) => {
    const image = `data:${file.mimetype};base64,${file.buffer.toString("base64")}`

    const result = await cloudinary.uploader.upload(image, { folder: "terra-and-thyme", allowed_formats: ["jpg", "jpeg", "png", "webp"] })

    return { image_url: result.secure_url, image_public_id: result.public_id }
}

// delete image
export const deleteImage = async (public_id: string) => {
    if (public_id) {
        await cloudinary.uploader.destroy(public_id)
    }
}