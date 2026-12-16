import { Router } from "express"
import {createMenuItem,getMenuItems,getMenuItemsByCategory,getMenuItemById,updateMenuItem,deleteMenuItem,searchMenuItems,updateMenuItemAvailability} from "../controllers/menuItemController"
import { authenticateUser } from "../middleware/authMiddleware"
import { authorizeAdmin } from "../middleware/adminMiddleware"
import upload from "../middleware/uploadMiddleware"


const router = Router()
// allow only admins to create menu items
router.post("/", authenticateUser, authorizeAdmin, upload.single("image"), createMenuItem)
// retrieve all menu items
router.get("/", getMenuItems)
// retrieve menu items by category
router.get("/category/:category_id", getMenuItemsByCategory)
// retrieve a specific menu item
router.get("/:id", getMenuItemById)
// allow only admins to update menu items
router.put("/:id", authenticateUser, authorizeAdmin, upload.single("image"), updateMenuItem)
// allow only admins to delete menu items
router.delete("/:id", authenticateUser, authorizeAdmin, deleteMenuItem)
router.get("/search", searchMenuItems)
// allow admins to update menu item availability
router.patch("/:id/availability",authenticateUser,authorizeAdmin,updateMenuItemAvailability)

export default router

