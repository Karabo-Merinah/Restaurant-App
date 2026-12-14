import { Router } from "express"
import {createMenuItem,getMenuItems,getMenuItemsByCategory} from "../controllers/menuItemController"
import { authenticateUser } from "../middleware/authMiddleware"
import { authorizeAdmin } from "../middleware/adminMiddleware"

const router = Router()
// allow only admins to create menu items
router.post("/", authenticateUser, authorizeAdmin, createMenuItem)
// retrieve all menu items
router.get("/", getMenuItems)
// retrieve menu items by category
router.get("/category/:category_id", getMenuItemsByCategory)

export default router