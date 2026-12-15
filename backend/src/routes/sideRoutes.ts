import { Router } from "express"
import { createSide, getSides,getSideById ,updateSide,deleteSide,updateSideAvailability} from "../controllers/sideController"
import { authenticateUser } from "../middleware/authMiddleware"
import { authorizeAdmin } from "../middleware/adminMiddleware"

const router = Router()

router.post("/", authenticateUser, authorizeAdmin, createSide)
router.get("/", getSides)
router.get("/:id", getSideById)
router.put("/:id", authenticateUser, authorizeAdmin, updateSide)
router.delete("/:id", authenticateUser, authorizeAdmin, deleteSide)
router.patch("/:id/availability", authenticateUser, authorizeAdmin, updateSideAvailability)

export default router