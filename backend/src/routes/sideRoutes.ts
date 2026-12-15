import { Router } from "express"
import { createSide, getSides,getSideById ,updateSide} from "../controllers/sideController"
import { authenticateUser } from "../middleware/authMiddleware"
import { authorizeAdmin } from "../middleware/adminMiddleware"

const router = Router()

router.post("/", authenticateUser, authorizeAdmin, createSide)
router.get("/", getSides)
router.get("/:id", getSideById)
router.put("/:id", authenticateUser, authorizeAdmin, updateSide)

export default router