import { Router } from "express"
import { getRestaurant, createRestaurant,updateRestaurant } from "../controllers/restaurantController"
import { authenticateUser } from "../middleware/authMiddleware"
import { authorizeAdmin } from "../middleware/adminMiddleware"

const router = Router()
// allow everyone to view restaurant information
router.get("/", getRestaurant)
// allow only the admin to create restaurant information
router.post("/", authenticateUser, authorizeAdmin, createRestaurant)
// allow only admins to update restaurant information
router.put("/:id", authenticateUser, authorizeAdmin, updateRestaurant)

export default router