import { Request, Response } from "express"
import pool from "../config/db"
import { MenuItemDetails } from "../types/menuItem"
import { DatabaseError } from "pg"

export const createMenuItem = async (req: Request, res: Response) => {
    try {
        const { category_id, name, description, price, is_available = true }: MenuItemDetails = req.body
        // check if the required fields are provided
        if (!Number.isInteger(category_id) || category_id <= 0 || category_id > 2147483647) {
            return res.status(400).json({ message: "Invalid category ID." })
        }
        if (!name || !name.trim()) {
            return res.status(400).json({ message: "Menu item name is required." })
        }
        //  check if the price is valid
        if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
            return res.status(400).json({ message: "Please provide a valid price." })
        }
        // check if availability is valid
        if (typeof is_available !== "boolean") {
            return res.status(400).json({ message: "Availability must be true or false." })
        }
        // check if the selected category exists
        const category = await pool.query("SELECT id FROM categories WHERE id = $1", [category_id]
        )
        if (category.rows.length === 0) {
            return res.status(404).json({ message: "Category not found." })
        }
        // check if the menu item already exists in the category
        const existing_item = await pool.query(`SELECT id FROM menu_items WHERE category_id = $1 AND LOWER(name) = LOWER($2)`,
            [category_id, name.trim()]
        )
        if (existing_item.rows.length > 0) {
            return res.status(409).json({ message: "Menu item already exists in this category." })
        }

        // save the menu item in the database
        const result = await pool.query(`INSERT INTO menu_items (category_id, name, description, price, is_available) VALUES ($1, $2, $3, $4, $5)RETURNING *`,
            [category_id, name.trim(), description || null, price, is_available]
        )

        return res.status(201).json({ message: "Menu item created successfully.", menu_item: result.rows[0] })
    }
    catch (error) {
        console.log(error)
        // check for duplicate menu items
        if (error instanceof DatabaseError && error.code === "23505") {
            return res.status(409).json({ message: "Menu item already exists in this category." })
        }
        return res.status(500).json({ message: "Could not create menu item." })
    }
}

export const getMenuItems = async (req: Request, res: Response) => {
    try {
        // retrieve all menu items with their category names
        const result = await pool.query(`SELECT menu_items.*, categories.name AS category_name FROM menu_items
             JOIN categories ON menu_items.category_id = categories.id ORDER BY menu_items.name ASC`
        )

        return res.status(200).json({ menu_items: result.rows })
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve menu items." })
    }
}

export const getMenuItemsByCategory = async (req: Request, res: Response) => {
    try {
        const category_id = Number(req.params.category_id)
        // check if the category ID is valid
        if (!Number.isInteger(category_id) || category_id <= 0 || category_id > 2147483647) {
            return res.status(400).json({ message: "Invalid category ID." })
        }

        // check if the category exists
        const category = await pool.query("SELECT id FROM categories WHERE id = $1", [category_id]
        )

        if (category.rows.length === 0) {
            return res.status(404).json({ message: "Category not found." })
        }

        // retrieve menu items belonging to the selected category
        const result = await pool.query(`SELECT menu_items.*, categories.name AS category_name FROM menu_items
             JOIN categories ON menu_items.category_id = categories.id  WHERE menu_items.category_id = $1  ORDER BY menu_items.name ASC`,
            [category_id]
        )

        return res.status(200).json({ menu_items: result.rows })
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve menu items." })
    }
}

export const getMenuItemById = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id)
        // check if the menu item ID is valid
        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({ message: "Invalid menu item ID." })
        }
        // retrieve the selected menu item
        const result = await pool.query(`SELECT menu_items.*, categories.name AS category_name FROM menu_items
             JOIN categories ON menu_items.category_id = categories.id WHERE menu_items.id = $1`, [id]
        )
        // check if the menu item exists
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Menu item not found." })
        }
        return res.status(200).json({ menu_item: result.rows[0] })
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve menu item." })
    }
}

export const updateMenuItem = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id)
        const { category_id, name, description, price, is_available }: MenuItemDetails = req.body
        // check if the menu item ID is valid
        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({ message: "Invalid menu item ID." })
        }

        // check if the category ID is valid
        if (!Number.isInteger(category_id) || category_id <= 0 || category_id > 2147483647) {
            return res.status(400).json({ message: "Invalid category ID." })
        }

        // validate the menu item name
        if (typeof name !== "string" || !name.trim() || name.trim().length > 150) {
            return res.status(400).json({ message: "Please provide a valid menu item name." })
        }

        // validate the description
        if (description != null && typeof description !== "string") {
            return res.status(400).json({ message: "Invalid description." })
        }

        // validate the price
        if (typeof price !== "number" || !Number.isFinite(price) || price < 0 || price > 99999999.99) {
            return res.status(400).json({ message: "Please provide a valid price." })
        }

        // validate availability
        if (typeof is_available !== "boolean") {
            return res.status(400).json({ message: "Availability must be true or false." })
        }

        // check if the menu item exists
        const menu_item = await pool.query("SELECT id FROM menu_items WHERE id = $1", [id]
        )

        if (menu_item.rows.length === 0) {
            return res.status(404).json({ message: "Menu item not found." })
        }

        // check if the selected category exists
        const category = await pool.query("SELECT id FROM categories WHERE id = $1", [category_id]
        )

        if (category.rows.length === 0) {
            return res.status(404).json({ message: "Category not found." })
        }

        // check if another menu item has the same name
        const existing_item = await pool.query(`SELECT id FROM menu_items WHERE category_id = $1 AND LOWER(name) = LOWER($2) AND id != $3`,
            [category_id, name.trim(), id]
        )
        if (existing_item.rows.length > 0) {
            return res.status(409).json({ message: "Menu item already exists in this category." })
        }
        // update the menu item information
        const result = await pool.query(`UPDATE menu_items SET category_id = $1, name = $2,description = $3,price = $4, is_available = $5 WHERE id = $6
             RETURNING *`,
            [category_id, name.trim(), description || null, price, is_available, id]
        )
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Menu item not found." })
        }
        return res.status(200).json({ message: "Menu item updated successfully.", menu_item: result.rows[0] })
    }
    catch (error) {
        console.log(error)
        // handled duplicate menu items
        if (error instanceof DatabaseError && error.code === "23505") {
            return res.status(409).json({ message: "Menu item already exists in this category." })
        }
        // handled a category being deleted during the update
        if (error instanceof DatabaseError && error.code === "23503") {
            return res.status(404).json({ message: "Category not found." })
        }
        return res.status(500).json({ message: "Could not update menu item." })
    }
}

export const deleteMenuItem = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id)
        // Check if the menu item id is valid
        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({ message: "Invalid menu item ID." })
        }
        // delete the menu item
        const result = await pool.query("DELETE FROM menu_items WHERE id = $1 RETURNING id", [id]
        )
        // check if the menu item exists
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Menu item not found." })
        }
        return res.status(200).json({ message: "Menu item deleted successfully." })
    }
    catch (error) {
        console.log(error)
        // foreign key constraint errors
        if (error instanceof DatabaseError && error.code === "23503") {
            return res.status(409).json({ message: "Cannot delete this menu item because it is still referenced." })
        }
        return res.status(500).json({ message: "Could not delete menu item." })
    }
}

export const searchMenuItems = async (req: Request, res: Response) => {
    try {
        const query = req.query.query
        // check if a search term is provided
        if (typeof query !== "string" || !query.trim()) {
            return res.status(400).json({ message: "Please provide a search term." })
        }
        // check the search term length
        if (query.trim().length > 150) {
            return res.status(400).json({ message: "Search term is too long." })
        }
        // search for available menu items
        const result = await pool.query(`SELECT menu_items.*, categories.name AS category_name  FROM menu_items
     JOIN categories ON menu_items.category_id = categories.id WHERE menu_items.is_available = true
     AND (LOWER(menu_items.name) LIKE LOWER($1) OR LOWER(menu_items.description) LIKE LOWER($1)  OR LOWER(categories.name) LIKE LOWER($1))
     ORDER BY menu_items.name ASC`,
            [`%${query.trim()}%`]
        )
        return res.status(200).json({ menu_items: result.rows })
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not search menu items." })
    }
}

export const updateMenuItemAvailability = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id)
        const { is_available } = req.body
        //  check if the menu item ID is valid
        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({message: "Invalid menu item ID."})
        }
        // check if availability is a boolean
        if (typeof is_available !== "boolean") {
            return res.status(400).json({message: "Availability must be true or false."})
        }
        // update the menu item availability
        const result = await pool.query(`UPDATE menu_items SET is_available = $1 WHERE id = $2 RETURNING *`, [is_available, id]
        )
        // check if the menu item exists
        if (result.rows.length === 0) {
            return res.status(404).json({message: "Menu item not found."})
        }
        return res.status(200).json({message: "Menu item availability updated successfully.",menu_item: result.rows[0]})
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({message: "Could not update menu item availability."})
    }
}