import { Router } from "express"
import {createCategory,getCategories,getCategoryById,updateCategory,deleteCategory} from "../controllers/categoryController"
import { authenticateUser } from "../middleware/authMiddleware"
import { authorizeAdmin } from "../middleware/adminMiddleware"
import upload from "../middleware/uploadMiddleware"

const router = Router()

// allow only admins to create categories
router.post("/", authenticateUser, authorizeAdmin, upload.single("image"), createCategory)
// retrieve all categories
router.get("/", getCategories)
// retrieve a specific category
router.get("/:id", getCategoryById)
// allow only admins to update categories
router.put("/:id", authenticateUser, authorizeAdmin, upload.single("image"), updateCategory)
// allow only admins to delete categories
router.delete("/:id", authenticateUser, authorizeAdmin, deleteCategory)

export default router