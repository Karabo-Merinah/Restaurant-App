import { Router } from "express"
import {assignSideToMenuItem,assignExtraToMenuItem,getMenuItemSides,getMenuItemExtras,removeSideFromMenuItem,removeExtraFromMenuItem,getAdminMenuItemOptions} from "../controllers/menuItemOptionController"
import { authenticateUser } from "../middleware/authMiddleware"
import { authorizeAdmin } from "../middleware/adminMiddleware"

const router = Router()

// assign options
router.post("/:menu_item_id/sides", authenticateUser, authorizeAdmin, assignSideToMenuItem)
router.post("/:menu_item_id/extras", authenticateUser, authorizeAdmin, assignExtraToMenuItem)
// retrieve available options
router.get("/:menu_item_id/sides", getMenuItemSides)
router.get("/:menu_item_id/extras", getMenuItemExtras)
// remove assigned options
router.delete("/:menu_item_id/sides/:side_id", authenticateUser, authorizeAdmin, removeSideFromMenuItem)
router.delete("/:menu_item_id/extras/:extra_id", authenticateUser, authorizeAdmin, removeExtraFromMenuItem)
// retrieve all assigned options for admin
router.get("/:menu_item_id/admin", authenticateUser, authorizeAdmin, getAdminMenuItemOptions)

export default router