import { Router } from "express"
import { registerUser, loginUser, googleAuth, getCurrentLoggedUser, updateUserProfile, changePassword } from "../controllers/authController"
import { authenticateUser } from "../middleware/authMiddleware"

const router = Router()

router.post("/register", registerUser)
router.post("/login", loginUser)
router.post("/google", googleAuth)
router.get("/me", authenticateUser, getCurrentLoggedUser)
router.put("/profile", authenticateUser, updateUserProfile)
router.put("/change-password", authenticateUser, changePassword)

export default router