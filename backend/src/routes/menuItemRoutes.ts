import { Router } from "express"
import { createMenuItem } from "../controllers/menuItemController"
import { authenticateUser } from "../middleware/authMiddleware"
import { authorizeAdmin } from "../middleware/adminMiddleware"

const router = Router()

// allow only admins to create menu items
router.post("/", authenticateUser, authorizeAdmin, createMenuItem)

export default router