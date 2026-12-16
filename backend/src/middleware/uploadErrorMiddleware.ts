import { Request, Response, NextFunction } from "express"
import multer from "multer"

// handle image upload errors
export const uploadErrorHandler = (error: Error, req: Request, res: Response, next: NextFunction) => {
    // check for multer errors
    if (error instanceof multer.MulterError) {
        if (error.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({ message: "Image size must not exceed 5MB." })
        }
        if (error.code === "LIMIT_UNEXPECTED_FILE") {
            return res.status(400).json({ message: "Please upload only one image using the image field." })
        }
        return res.status(400).json({ message: error.message })
    }
    // check for invalid image formats
    if (error.message === "Only JPG, PNG and WEBP images are allowed.") {
        return res.status(400).json({ message: error.message })
    }
    next(error)
}