import { Router } from "express"
import { registerUser, loginUser, getCurrentLoggedUser } from "../controllers/authController"

const router = Router()

router.post("/register", registerUser)
router.post("/login", loginUser)
router.get("/me",getCurrentLoggedUser)

export default router