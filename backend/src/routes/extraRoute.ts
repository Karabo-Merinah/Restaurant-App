import { Router } from "express"
import {createExtra,getExtras,getExtraById,updateExtra,deleteExtra,updateExtraAvailability} from "../controllers/extraController"
import { authenticateUser } from "../middleware/authMiddleware"
import { authorizeAdmin } from "../middleware/adminMiddleware"

const router = Router()

router.post("/", authenticateUser, authorizeAdmin, createExtra)
router.get("/", getExtras)
router.get("/:id", getExtraById)
router.put("/:id", authenticateUser, authorizeAdmin, updateExtra)
router.delete("/:id", authenticateUser, authorizeAdmin, deleteExtra)
router.patch("/:id/availability", authenticateUser, authorizeAdmin, updateExtraAvailability)

export default router