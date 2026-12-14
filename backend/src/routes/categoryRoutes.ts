import { Router } from "express"
import { createCategory,getCategories } from "../controllers/categoryController"
import { authenticateUser } from "../middleware/authMiddleware"
import { authorizeAdmin } from "../middleware/adminMiddleware"

const router = Router()

// allow only admins to create categories
router.post("/", authenticateUser, authorizeAdmin, createCategory)
router.get("/",getCategories)

export default router