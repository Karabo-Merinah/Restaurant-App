import { Router } from "express"
import { getDashboardStats, getOrderStats, getMonthlyRevenue, getPopularMenuItems } from "../controllers/dashboardController"
import { authenticateUser } from "../middleware/authMiddleware"
import { authorizeAdmin } from "../middleware/adminMiddleware"

const router = Router()

router.get("/stats", authenticateUser, authorizeAdmin, getDashboardStats)
router.get("/orders", authenticateUser, authorizeAdmin, getOrderStats)
router.get("/revenue", authenticateUser, authorizeAdmin, getMonthlyRevenue)
router.get("/popular-items", authenticateUser, authorizeAdmin, getPopularMenuItems)

export default router