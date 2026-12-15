import { Router } from "express"
import { createSide } from "../controllers/sideController"
import { authenticateUser } from "../middleware/authMiddleware"
import { authorizeAdmin } from "../middleware/adminMiddleware"

const router = Router()
router.post("/", authenticateUser, authorizeAdmin, createSide)

export default router