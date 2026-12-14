import { Router } from "express"
import { createCategory,getCategories,getCategoryById } from "../controllers/categoryController"
import { authenticateUser } from "../middleware/authMiddleware"
import { authorizeAdmin } from "../middleware/adminMiddleware"

const router = Router()

// allow only admins to create categories
router.post("/", authenticateUser, authorizeAdmin, createCategory)

router.get("/",getCategories)
router.get("/:id",getCategoryById)

export default router