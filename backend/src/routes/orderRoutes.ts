import { Router } from "express"
import { getCheckoutDetails, calculateOrderTotal, placeOrder, getUserOrders } from "../controllers/orderController"
import { authenticateUser } from "../middleware/authMiddleware"

const router = Router()

// checkout
router.get("/checkout", authenticateUser, getCheckoutDetails)
router.post("/calculate-total", authenticateUser, calculateOrderTotal)

// orders
router.post("/", authenticateUser, placeOrder)
router.get("/", authenticateUser, getUserOrders)

export default router