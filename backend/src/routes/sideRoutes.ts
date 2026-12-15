import { Router } from "express"
import { createSide, getSides,getSideById } from "../controllers/sideController"
import { authenticateUser } from "../middleware/authMiddleware"
import { authorizeAdmin } from "../middleware/adminMiddleware"

const router = Router()

router.post("/", authenticateUser, authorizeAdmin, createSide)
router.get("/", getSides)
router.get("/:id", getSideById)

export default router