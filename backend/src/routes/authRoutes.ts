import { Router } from "express"
import {registerUser,loginUser,getCurrentLoggedUser,updateUserProfile} from "../controllers/authController"
import { authenticateUser } from "../middleware/authMiddleware"

const router = Router()

router.post("/register", registerUser)
router.post("/login", loginUser)
router.get("/me", authenticateUser, getCurrentLoggedUser)
router.put("/profile", authenticateUser, updateUserProfile)

export default router