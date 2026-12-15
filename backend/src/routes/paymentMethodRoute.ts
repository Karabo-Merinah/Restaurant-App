import { Router } from "express"
import {addPaymentMethod,getPaymentMethods,getPaymentMethodById,updatePaymentMethod,deletePaymentMethod,setDefaultPaymentMethod} from "../controllers/paymentMethodController"
import { authenticateUser } from "../middleware/authMiddleware"

const router = Router()

router.post("/", authenticateUser, addPaymentMethod)
router.get("/", authenticateUser, getPaymentMethods)
router.get("/:id", authenticateUser, getPaymentMethodById)
router.put("/:id", authenticateUser, updatePaymentMethod)
router.delete("/:id", authenticateUser, deletePaymentMethod)
router.patch("/:id/default", authenticateUser, setDefaultPaymentMethod)

export default router