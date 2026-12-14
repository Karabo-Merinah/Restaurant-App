import { Router } from "express"
import { createMenuItem, getMenuItems } from "../controllers/menuItemController"
import { authenticateUser } from "../middleware/authMiddleware"
import { authorizeAdmin } from "../middleware/adminMiddleware"

const router = Router()

// allow only admins to create menu items
router.post("/", authenticateUser, authorizeAdmin, createMenuItem)
// allow everyone to retrieve menu items
router.get("/", getMenuItems)

export default router