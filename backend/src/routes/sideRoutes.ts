import { Router } from "express"
import { createSide, getSides } from "../controllers/sideController"
import { authenticateUser } from "../middleware/authMiddleware"
import { authorizeAdmin } from "../middleware/adminMiddleware"

const router = Router()

router.post("/", authenticateUser, authorizeAdmin, createSide)
router.get("/", getSides)

export default router