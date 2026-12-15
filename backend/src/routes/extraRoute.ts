import { Router } from "express"
import {createExtra,getExtras,getExtraById} from "../controllers/extraController"
import { authenticateUser } from "../middleware/authMiddleware"
import { authorizeAdmin } from "../middleware/adminMiddleware"

const router = Router()

router.post("/", authenticateUser, authorizeAdmin, createExtra)
router.get("/", getExtras)
router.get("/:id", getExtraById)

export default router