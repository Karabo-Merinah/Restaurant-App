import { Router } from "express"
import {assignSideToMenuItem,assignExtraToMenuItem} from "../controllers/menuItemOptionController"
import { authenticateUser } from "../middleware/authMiddleware"
import { authorizeAdmin } from "../middleware/adminMiddleware"

const router = Router()

router.post("/:menu_item_id/sides", authenticateUser, authorizeAdmin, assignSideToMenuItem)
router.post("/:menu_item_id/extras", authenticateUser, authorizeAdmin, assignExtraToMenuItem)

export default router