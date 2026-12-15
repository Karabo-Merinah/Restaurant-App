import { Router } from "express"
import {createExtra,getExtras,getExtraById,updateExtra,deleteExtra} from "../controllers/extraController"
import { authenticateUser } from "../middleware/authMiddleware"
import { authorizeAdmin } from "../middleware/adminMiddleware"

const router = Router()

router.post("/", authenticateUser, authorizeAdmin, createExtra)
router.get("/", getExtras)
router.get("/:id", getExtraById)
router.put("/:id", authenticateUser, authorizeAdmin, updateExtra)
router.delete("/:id", authenticateUser, authorizeAdmin, deleteExtra)

export default router