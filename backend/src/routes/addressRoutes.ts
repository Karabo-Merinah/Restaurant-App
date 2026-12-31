import { Router } from "express"
import { rateLimit } from "express-rate-limit"
import { searchAddresses } from "../controllers/addressController"

const router = Router()

// limit address searches across the application
const addressLimiter = rateLimit({
    windowMs: 24 * 60 * 60 * 1000,
    limit: 2000,
    keyGenerator: () => "address-search",
    message: { message: "Address search limit reached for today." }
})

// limit requests made within one second
const searchLimiter = rateLimit({
    windowMs: 1000, limit: 4, keyGenerator: () => "address-search",
    message: { message: "Too many requests. Please try again." }
})

router.post("/search", searchLimiter, addressLimiter, searchAddresses)

export default router