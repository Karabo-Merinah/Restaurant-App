import { Router } from "express"
import {getRestaurant} from "../controllers/restaurantController"
import { authenticateUser } from "../middleware/authMiddleware"
import { authorizeAdmin } from "../middleware/adminMiddleware"

const router = Router()

// allow everyone to view restaurant information
router.get("/", getRestaurant)

export default router