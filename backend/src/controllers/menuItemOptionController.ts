import { Request, Response } from "express"
import { DatabaseError } from "pg"
import pool from "../config/db"
import { isValidId, toNumber } from "../utils/validation"

// assign a side to a menu item
export const assignSideToMenuItem = async (req: Request, res: Response) => {
    try {

        const menu_item_id = toNumber(req.params.menu_item_id)
        // check if the request body is provided
        if (!req.body) {
            return res.status(400).json({ message: "Request body is required" })
        }
        const { side_id } = req.body
        // check if the menu item id is valid
        if (!isValidId(menu_item_id)) {
            return res.status(400).json({ message: "Invalid menu item ID." })
        }
        // check if the side id is valid
        if (!isValidId(side_id)) {
            return res.status(400).json({ message: "Invalid side ID." })
        }
        // check if the menu item exists
        const menu_item = await pool.query("SELECT id FROM menu_items WHERE id = $1", [menu_item_id])
        if (menu_item.rows.length === 0) {
            return res.status(404).json({ message: "Menu item not found." })
        }
        // check if the side exists
        const side = await pool.query("SELECT id FROM sides WHERE id = $1", [side_id])
        if (side.rows.length === 0) {
            return res.status(404).json({ message: "Side not found." })
        }
        // assign the side to the menu item
        const result = await pool.query(`INSERT INTO menu_item_sides (menu_item_id, side_id) VALUES ($1, $2) RETURNING *`,
            [menu_item_id, side_id])
        return res.status(201).json({ message: "Side assigned to menu item successfully.", assignment: result.rows[0] })
    } catch (error) {
        console.log(error)
        // check for duplicate assignments
        if (error instanceof DatabaseError && error.code === "23505") {
            return res.status(409).json({ message: "This side is already assigned to this menu item." })
        }
        if (error instanceof DatabaseError && error.code === "23503") {
            return res.status(404).json({ message: "Menu item or side not found." })
        }
        return res.status(500).json({ message: "Could not assign side to menu item." })
    }
}

// assign an extra to a menu item
export const assignExtraToMenuItem = async (req: Request, res: Response) => {
    try {
        const menu_item_id = toNumber(req.params.menu_item_id)
        // check if the request body is provided
        if (!req.body) {
            return res.status(400).json({ message: "Request body is required" })
        }
        const { extra_id } = req.body
        // check if the menu item id is valid
        if (!isValidId(menu_item_id)) {
            return res.status(400).json({ message: "Invalid menu item ID." })
        }
        // check if the extra id is valid
        if (!isValidId(extra_id)) {
            return res.status(400).json({ message: "Invalid extra ID." })
        }
        // check if the menu item exists
        const menu_item = await pool.query("SELECT id FROM menu_items WHERE id = $1", [menu_item_id])
        if (menu_item.rows.length === 0) {
            return res.status(404).json({ message: "Menu item not found." })
        }
        // check if the extra exists
        const extra = await pool.query("SELECT id FROM extras WHERE id = $1", [extra_id])
        if (extra.rows.length === 0) {
            return res.status(404).json({ message: "Extra not found." })
        }
        // assign the extra to the menu item
        const result = await pool.query(`INSERT INTO menu_item_extras (menu_item_id, extra_id) VALUES ($1, $2) RETURNING *`, [menu_item_id, extra_id])
        return res.status(201).json({ message: "Extra assigned to menu item successfully.", assignment: result.rows[0] })
    } catch (error) {
        console.log(error)
        // check for duplicate assignments
        if (error instanceof DatabaseError && error.code === "23505") {
            return res.status(409).json({ message: "This extra is already assigned to this menu item." })
        }
        if (error instanceof DatabaseError && error.code === "23503") {
            return res.status(404).json({ message: "Menu item or extra not found." })
        }
        return res.status(500).json({ message: "Could not assign extra to menu item." })
    }
}

export const getMenuItemSides = async (req: Request, res: Response) => {
    try {
        const menu_item_id = toNumber(req.params.menu_item_id)

        // check if the menu item id is valid
        if (!isValidId(menu_item_id)) {
            return res.status(400).json({ message: "Invalid menu item ID" })
        }
        // check if the menu item exists
        const menuItem = await pool.query("SELECT id FROM menu_items WHERE id = $1", [menu_item_id])
        if (menuItem.rows.length === 0) {
            return res.status(404).json({ message: "Menu item not found" })
        }
        // get available sides assigned to the menu item
        const result = await pool.query(`SELECT sides.* FROM sides JOIN menu_item_sides ON sides.id = menu_item_sides.side_id
             WHERE menu_item_sides.menu_item_id = $1 AND sides.is_available = true ORDER BY sides.name ASC`,
            [menu_item_id])
        return res.status(200).json(result.rows)
    } catch (error) {
        console.error(error)
        return res.status(500).json({ message: "Failed to retrieve menu item sides" })
    }
}
export const getMenuItemExtras = async (req: Request, res: Response) => {
    try {
        const menu_item_id = toNumber(req.params.menu_item_id)
        // check if the menu item id is valid
        if (!isValidId(menu_item_id)) {
            return res.status(400).json({ message: "Invalid menu item ID" })
        }
        const menuItem = await pool.query("SELECT id FROM menu_items WHERE id = $1", [menu_item_id])

        if (menuItem.rows.length === 0) {
            return res.status(404).json({ message: "Menu item not found" })
        }

        // get available extras assigned to the menu item
        const result = await pool.query(`SELECT extras.* FROM extras JOIN menu_item_extras ON extras.id = menu_item_extras.extra_id
             WHERE menu_item_extras.menu_item_id = $1 AND extras.is_available = true ORDER BY extras.name ASC`,
            [menu_item_id])

        return res.status(200).json(result.rows)

    } catch (error) {
        console.error(error)
        return res.status(500).json({ message: "Failed to retrieve menu item extras" })
    }
}

export const removeSideFromMenuItem = async (req: Request, res: Response) => {
    try {
        const menu_item_id = toNumber(req.params.menu_item_id)
        const side_id = toNumber(req.params.side_id)

        // check if the menu item id is valid
        if (!isValidId(menu_item_id)) {
            return res.status(400).json({ message: "Invalid menu item ID" })
        }

        // check if the side id is valid
        if (!isValidId(side_id)) {
            return res.status(400).json({ message: "Invalid side ID" })
        }
        // remove the assigned side
        const result = await pool.query(`DELETE FROM menu_item_sides WHERE menu_item_id = $1 AND side_id = $2 RETURNING id`,
            [menu_item_id, side_id])

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Side is not assigned to this menu item" })
        }
        return res.status(200).json({ message: "Side removed from menu item successfully" })
    } catch (error) {
        console.error(error)
        return res.status(500).json({ message: "Failed to remove assigned side" })
    }
}

export const removeExtraFromMenuItem = async (req: Request, res: Response) => {
    try {
        const menu_item_id = toNumber(req.params.menu_item_id)
        const extra_id = toNumber(req.params.extra_id)

        // check if the menu item id is valid
        if (!isValidId(menu_item_id)) {
            return res.status(400).json({ message: "Invalid menu item ID" })
        }
        // check if the extra id is valid
        if (!isValidId(extra_id)) {
            return res.status(400).json({ message: "Invalid extra ID" })
        }

        // remove the assigned extra
        const result = await pool.query(`DELETE FROM menu_item_extras WHERE menu_item_id = $1 AND extra_id = $2 RETURNING id`,
            [menu_item_id, extra_id])

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Extra is not assigned to this menu item" })
        }
        return res.status(200).json({ message: "Extra removed from menu item successfully" })

    } catch (error) {
        console.error(error)
        return res.status(500).json({ message: "Failed to remove assigned extra" })
    }
}

export const getAdminMenuItemOptions = async (req: Request, res: Response) => {
    try {
        const menu_item_id = toNumber(req.params.menu_item_id)
        // check if the menu item id is valid
        if (!isValidId(menu_item_id)) {
            return res.status(400).json({ message: "Invalid menu item ID" })
        }
        const menuItem = await pool.query("SELECT id FROM menu_items WHERE id = $1", [menu_item_id])
        if (menuItem.rows.length === 0) {
            return res.status(404).json({ message: "Menu item not found" })
        }

        // get all assigned sides
        const sides = await pool.query(`SELECT sides.* FROM sides  JOIN menu_item_sides ON sides.id = menu_item_sides.side_id
             WHERE menu_item_sides.menu_item_id = $1  ORDER BY sides.name ASC`, [menu_item_id])
        // get all assigned extras
        const extras = await pool.query(`SELECT extras.* FROM extras JOIN menu_item_extras ON extras.id = menu_item_extras.extra_id
             WHERE menu_item_extras.menu_item_id = $1 ORDER BY extras.name ASC`, [menu_item_id])
        return res.status(200).json({ sides: sides.rows, extras: extras.rows })

    } catch (error) {
        console.error(error)
        return res.status(500).json({ message: "Failed to retrieve assigned options" })
    }
}
