import { Router } from "express"
import { getRestaurant, createRestaurant, updateRestaurant } from "../controllers/restaurantController"
import { authenticateUser } from "../middleware/authMiddleware"
import { authorizeAdmin } from "../middleware/adminMiddleware"
import upload from "../middleware/uploadMiddleware"

const router = Router()

router.get("/", getRestaurant)
router.post("/", authenticateUser, authorizeAdmin, upload.single("image"), createRestaurant)
router.put("/:id", authenticateUser, authorizeAdmin, upload.single("image"), updateRestaurant)

export default router