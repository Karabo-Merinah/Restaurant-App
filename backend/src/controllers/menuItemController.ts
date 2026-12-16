import { Request, Response } from "express"
import pool from "../config/db"
import { MenuItemDetails } from "../types/menuItem"
import { DatabaseError } from "pg"
import { uploadImage, deleteImage } from "../services/imageService"


export const createMenuItem = async (req: Request, res: Response) => {
    let image_public_id: string | null = null
    try {
        const { name, description }: MenuItemDetails = req.body
        const category_id = Number(req.body.category_id)
        const price = Number(req.body.price)
        const availability = req.body.is_available
        // check if the required fields are provided
        if (!Number.isInteger(category_id) || category_id <= 0) {
            return res.status(400).json({ message: "Invalid category ID." })
        }
        if (typeof name !== "string" || !name.trim() || name.trim().length > 150) {
            return res.status(400).json({ message: "Please provide a valid menu item name." })
        }
        // validate the description
        if (description != null && typeof description !== "string") {
            return res.status(400).json({ message: "Invalid description." })
        }
        // check if the price is valid
        if (req.body.price == null || String(req.body.price).trim() === "" || !Number.isFinite(price) || price < 0) {
            return res.status(400).json({ message: "Please provide a valid price." })
        }
        // check if availability is valid
        if (availability !== undefined && availability !== "true" && availability !== "false" && typeof availability !== "boolean") {
            return res.status(400).json({ message: "Availability must be true or false." })
        }
        const is_available = availability === undefined || availability === true || availability === "true"
        // check if the selected category exists
        const category = await pool.query("SELECT id FROM categories WHERE id = $1", [category_id])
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
        // check if an image was selected
        if (!req.file) {
            return res.status(400).json({ message: "Please select a menu item image." })
        }
        // upload the image to cloudinary
        const image = await uploadImage(req.file)
        image_public_id = image.image_public_id
        // save the menu item in the database
        const result = await pool.query(`INSERT INTO menu_items (category_id, name, description, price, is_available, image_url, image_public_id)
            VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [category_id, name.trim(), description || null, price, is_available, image.image_url, image_public_id]
        )
        image_public_id = null
        return res.status(201).json({ message: "Menu item created successfully.", menu_item: result.rows[0] })
    }
    catch (error) {
        // delete the uploaded image if saving fails
        if (image_public_id) {
            await deleteImage(image_public_id).catch(console.log)
        }
        console.log(error)
        // check for duplicate menu items
        if (error instanceof DatabaseError && error.code === "23505") {
            return res.status(409).json({ message: "Menu item already exists in this category." })
        }
        if (error instanceof DatabaseError && error.code === "23503") {
            return res.status(404).json({ message: "Category not found." })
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
        if (!Number.isInteger(category_id) || category_id <= 0 ) {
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
        if (!Number.isInteger(id) || id <= 0 ) {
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
    let new_image_public_id: string | null = null
    try {
        const id = Number(req.params.id)
        const { name, description }: MenuItemDetails = req.body
        const category_id = Number(req.body.category_id)
        const price = Number(req.body.price)
        const availability = req.body.is_available
        // check if the menu item ID is valid
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: "Invalid menu item ID." })
        }
        // check if the category ID is valid
        if (!Number.isInteger(category_id) || category_id <= 0) {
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
        if (req.body.price == null || String(req.body.price).trim() === "" || !Number.isFinite(price) || price < 0) {
            return res.status(400).json({ message: "Please provide a valid price." })
        }
        // validate availability
        if (availability !== "true" && availability !== "false" && typeof availability !== "boolean") {
            return res.status(400).json({ message: "Availability must be true or false." })
        }
        const is_available = availability === true || availability === "true"
        // check if the menu item exists
        const menu_item = await pool.query("SELECT * FROM menu_items WHERE id = $1", [id])
        if (menu_item.rows.length === 0) {
            return res.status(404).json({ message: "Menu item not found." })
        }
        const item = menu_item.rows[0]
        // check if the selected category exists
        const category = await pool.query("SELECT id FROM categories WHERE id = $1", [category_id])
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
        // keep the existing image
        let image_url = item.image_url
        let image_public_id = item.image_public_id
        // upload a new image if selected
        if (req.file) {
            const image = await uploadImage(req.file)
            image_url = image.image_url
            image_public_id = image.image_public_id
            new_image_public_id = image.image_public_id
        }
        // update the menu item information
        const result = await pool.query(`UPDATE menu_items SET category_id = $1, name = $2, description = $3, price = $4, is_available = $5, image_url = $6, image_public_id = $7
            WHERE id = $8 RETURNING *`,
            [category_id, name.trim(), description || null, price, is_available, image_url, image_public_id, id]
        )
        if (result.rows.length === 0) {
            if (new_image_public_id) {
                await deleteImage(new_image_public_id).catch(console.log)
            }
            return res.status(404).json({ message: "Menu item not found." })
        }
        new_image_public_id = null
        // delete the old image after a successful update
        if (req.file && item.image_public_id) {
            await deleteImage(item.image_public_id).catch(console.log)
        }
        return res.status(200).json({ message: "Menu item updated successfully.", menu_item: result.rows[0] })
    }
    catch (error) {
        // delete the new image if updating fails
        if (new_image_public_id) {
            await deleteImage(new_image_public_id).catch(console.log)
        }
        console.log(error)
        // handle duplicate menu items
        if (error instanceof DatabaseError && error.code === "23505") {
            return res.status(409).json({ message: "Menu item already exists in this category." })
        }
        // handle a category being deleted during the update
        if (error instanceof DatabaseError && error.code === "23503") {
            return res.status(404).json({ message: "Category not found." })
        }
        return res.status(500).json({ message: "Could not update menu item." })
    }
}

export const deleteMenuItem = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id)
        // check if the menu item ID is valid
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: "Invalid menu item ID." })
        }
        // delete the menu item
        const result = await pool.query("DELETE FROM menu_items WHERE id = $1 RETURNING id, image_public_id", [id])
        // check if the menu item exists
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Menu item not found." })
        }
        // delete the menu item image from cloudinary
        if (result.rows[0].image_public_id) {
            await deleteImage(result.rows[0].image_public_id).catch(console.log)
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
        if (!Number.isInteger(id) || id <= 0 ) {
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