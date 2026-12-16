import multer from "multer"

// store the image temporarily in memory
const storage = multer.memoryStorage()

// configure image upload
const upload = multer({
    storage: storage,
    limits: {fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"]
        if (!allowedTypes.includes(file.mimetype)) {
            return cb(new Error("Only JPG, PNG and WEBP images are allowed."))
        }
        cb(null, true)
    }
})

export default upload