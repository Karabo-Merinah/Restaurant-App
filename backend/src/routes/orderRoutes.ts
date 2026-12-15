import { Router } from "express"
import {getCheckoutDetails,calculateOrderTotal,placeOrder,getUserOrders,getOrderById,getAllOrders,updateOrderStatus} from "../controllers/orderController"
import { authenticateUser } from "../middleware/authMiddleware"
import { authorizeAdmin } from "../middleware/adminMiddleware"

const router = Router()

// checkout
router.get("/checkout", authenticateUser, getCheckoutDetails)
router.post("/calculate-total", authenticateUser, calculateOrderTotal)
// customer orders
router.post("/", authenticateUser, placeOrder)
router.get("/", authenticateUser, getUserOrders)
// admin orders
router.get("/admin", authenticateUser, authorizeAdmin, getAllOrders)
router.patch("/:id/status", authenticateUser, authorizeAdmin, updateOrderStatus)
// order details
router.get("/:id", authenticateUser, getOrderById)

export default router