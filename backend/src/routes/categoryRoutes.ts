import { Router } from "express"
import {createCategory,getCategories,getCategoryById,updateCategory} from "../controllers/categoryController"
import { authenticateUser } from "../middleware/authMiddleware"
import { authorizeAdmin } from "../middleware/adminMiddleware"

const router = Router()

// allow only admins to create categories
router.post("/", authenticateUser, authorizeAdmin, createCategory)
// retrieve all categories
router.get("/", getCategories)
// retrieve a specific category
router.get("/:id", getCategoryById)
// allow only admins to update categories
router.put("/:id", authenticateUser, authorizeAdmin, updateCategory)

export default router