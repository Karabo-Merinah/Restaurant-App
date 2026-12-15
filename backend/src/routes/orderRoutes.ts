import { Router } from "express"
import {getCheckoutDetails,calculateOrderTotal} from "../controllers/orderController"
import { authenticateUser } from "../middleware/authMiddleware"

const router = Router()

// checkout
router.get("/checkout", authenticateUser, getCheckoutDetails)
router.post("/calculate-total", authenticateUser, calculateOrderTotal)

export default router