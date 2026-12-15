import { Router } from "express"
import { initializePayment, verifyPayment } from "../controllers/paymentController"
import { authenticateUser } from "../middleware/authMiddleware"

const router = Router()

router.post("/initialize/:id", authenticateUser, initializePayment)
router.post("/verify/:id", authenticateUser, verifyPayment)

export default router