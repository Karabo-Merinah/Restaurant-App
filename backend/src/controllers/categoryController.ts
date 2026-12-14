import { Request, Response } from "express"
import pool from "../config/db"
import { CategoryDetails } from "../types/category"
import { DatabaseError } from "pg"

export const createCategory = async (req: Request, res: Response) => {
    try {
        const { restaurant_id, name, description }: CategoryDetails = req.body

        // check if the required fields are filled in
        if (!Number.isInteger(restaurant_id) || restaurant_id <= 0 || restaurant_id > 2147483647) {
            return res.status(400).json({ message: "Invalid restaurant ID." })
        }
        if (!name || !name.trim()) {
            return res.status(400).json({ message: "Category name is required." })
        }
        // check if the restaurant exists
        const restaurant = await pool.query("SELECT id FROM restaurants WHERE id = $1", [restaurant_id]
        )

        if (restaurant.rows.length === 0) {
            return res.status(404).json({ message: "Restaurant not found." })
        }

        //  check if the category already exists
        const existing_category = await pool.query(`SELECT id FROM categories WHERE restaurant_id = $1 AND LOWER(name) = LOWER($2)`,
            [restaurant_id, name.trim()]
        )

        if (existing_category.rows.length > 0) {
            return res.status(409).json({ message: "Category already exists." })
        }

        // save the category in the database
        const result = await pool.query(`INSERT INTO categories (restaurant_id, name, description) VALUES ($1, $2, $3) RETURNING *`,
            [restaurant_id, name.trim(), description || null]
        )

        return res.status(201).json({ message: "Category created successfully.", category: result.rows[0] })
    }
    catch (error) {
        console.log(error)
        // check for duplicate categories
        if (error instanceof DatabaseError && error.code === "23505") {
            return res.status(409).json({message: "Category already exists."})
        }
        return res.status(500).json({ message: "Could not create category." })
    }
}
export const getCategories = async (req: Request, res: Response) => {
    try {
        // retrieve all categories from the database
        const result = await pool.query("SELECT * FROM categories ORDER BY name ASC")
        return res.status(200).json({ categories: result.rows })
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve categories." })
    }
}
export const getCategoryById = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id)
        // check if the category ID is valid
        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({ message: "Invalid category ID." })
        }
        // retrieve the selected category
        const result = await pool.query("SELECT * FROM categories WHERE id = $1", [id])
        // check if the category exists
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Category not found." })
        }
        return res.status(200).json({ category: result.rows[0] })
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve category." })
    }
}

export const updateCategory = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id)
        // check if the category ID is valid
        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({ message: "Invalid category ID." })
        }
        const { name, description } = req.body
        // check if the category name is provided
        if (!name || !name.trim()) {
            return res.status(400).json({ message: "Category name is required." })
        }

        // check if the category exists
        const existing_category = await pool.query("SELECT * FROM categories WHERE id = $1", [id]
        )

        if (existing_category.rows.length === 0) {
            return res.status(404).json({ message: "Category not found." })
        }
        const restaurant_id = existing_category.rows[0].restaurant_id
        // check if another category has the same name
        const duplicate_category = await pool.query(`SELECT id FROM categories WHERE restaurant_id = $1  AND LOWER(name) = LOWER($2)  AND id != $3`,
            [restaurant_id, name.trim(), id]
        )

        if (duplicate_category.rows.length > 0) {
            return res.status(409).json({ message: "Category already exists." })
        }

        // update the category information
        const result = await pool.query(`UPDATE categories SET name = $1, description = $2 WHERE id = $3 RETURNING *`,
            [name.trim(), description || null, id]
        )
        return res.status(200).json({
            message: "Category updated successfully.", category: result.rows[0]
        })
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not update category." })
    }
}
export const deleteCategory = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id)
        // check if the category ID is valid
        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({ message: "Invalid category ID." })
        }
        // check if the category contains menu items
        const menu_items = await pool.query("SELECT id FROM menu_items WHERE category_id = $1", [id]
        )

        if (menu_items.rows.length > 0) {
            return res.status(409).json({ message: "Cannot delete a category that contains menu items." })
        }

        // delete the category
        const result = await pool.query("DELETE FROM categories WHERE id = $1 RETURNING id", [id]
        )

        //  check if the category exists
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Category not found." })
        }

        return res.status(200).json({ message: "Category deleted successfully." })
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not delete category." })
    }
}