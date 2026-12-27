import { Request, Response } from "express"
import pool from "../config/db"
import { CategoryDetails } from "../types/category"
import { DatabaseError } from "pg"
import { uploadImage, deleteImage } from "../services/imageService"
import { hasText, isValidId, toNumber } from "../utils/validation"

export const createCategory = async (req: Request, res: Response) => {
    let image_public_id: string | null = null

    try {
        const { name, description }: CategoryDetails = req.body || {}
        const restaurant_id = toNumber(req.body?.restaurant_id)
        // check if the restaurant id is valid
        if (!isValidId(restaurant_id)) {
            return res.status(400).json({ message: "Invalid restaurant ID." })
        }
        // validate the category name
        if (!hasText(name) || name.trim().length > 100) {
            return res.status(400).json({ message: "Category name is required." })
        }
        // validate the description
        if (description != null && typeof description !== "string") {
            return res.status(400).json({ message: "Invalid description." })
        }
        // check if the restaurant exists
        const restaurant = await pool.query("SELECT id FROM restaurants WHERE id = $1", [restaurant_id])
        if (restaurant.rows.length === 0) {
            return res.status(404).json({ message: "Restaurant not found." })
        }
        // check if the category already exists
        const existing_category = await pool.query(`SELECT id FROM categories WHERE restaurant_id = $1 AND LOWER(name) = LOWER($2)`,
            [restaurant_id, name.trim()])
        if (existing_category.rows.length > 0) {
            return res.status(409).json({ message: "Category already exists." })
        }
        // check if an image was selected
        if (!req.file) {
            return res.status(400).json({ message: "Please select a category image." })
        }
        // upload the image to cloudinary
        const image = await uploadImage(req.file)
        image_public_id = image.image_public_id
        // save the category in the database
        const result = await pool.query(`INSERT INTO categories (restaurant_id, name, description, image_url, image_public_id)
            VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [restaurant_id, name.trim(), description?.trim() || null, image.image_url, image_public_id])
        image_public_id = null
        return res.status(201).json({ message: "Category created successfully.", category: result.rows[0] })
    } catch (error) {
        // delete the uploaded image if saving fails
        if (image_public_id) {
            await deleteImage(image_public_id).catch(console.log)
        }
        console.log(error)
        // check for duplicate categories
        if (error instanceof DatabaseError && error.code === "23505") {
            return res.status(409).json({ message: "Category already exists." })
        }
        if (error instanceof DatabaseError && error.code === "23503") {
            return res.status(404).json({ message: "Restaurant not found." })
        }
        return res.status(500).json({ message: "Could not create category." })
    }
}

export const getCategories = async (req: Request, res: Response) => {
    try {
        // retrieve all categories from the database
        const result = await pool.query("SELECT * FROM categories ORDER BY name ASC")
        return res.status(200).json({ categories: result.rows })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve categories." })
    }
}

export const getCategoryById = async (req: Request, res: Response) => {
    try {
        const id = toNumber(req.params.id)
        // check if the category id is valid
        if (!isValidId(id)) {
            return res.status(400).json({ message: "Invalid category ID." })
        }
        // retrieve the selected category
        const result = await pool.query("SELECT * FROM categories WHERE id = $1", [id])
        // check if the category exists
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Category not found." })
        }
        return res.status(200).json({ category: result.rows[0] })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve category." })
    }
}

export const updateCategory = async (req: Request, res: Response) => {
    let new_image_public_id: string | null = null

    try {
        const id = toNumber(req.params.id)
        // check if the category id is valid
        if (!isValidId(id)) {
            return res.status(400).json({ message: "Invalid category ID." })
        }
        const { name, description } = req.body || {}
        // check if the category name is provided
        if (!hasText(name) || name.trim().length > 100) {
            return res.status(400).json({ message: "Category name is required." })
        }
        // validate the description
        if (description != null && typeof description !== "string") {
            return res.status(400).json({ message: "Invalid description." })
        }
        // check if the category exists
        const existing_category = await pool.query("SELECT * FROM categories WHERE id = $1", [id])
        if (existing_category.rows.length === 0) {
            return res.status(404).json({ message: "Category not found." })
        }
        const category = existing_category.rows[0]
        const restaurant_id = category.restaurant_id
        // check if another category has the same name
        const duplicate_category = await pool.query(`SELECT id FROM categories WHERE restaurant_id = $1 AND LOWER(name) = LOWER($2) AND id != $3`,
            [restaurant_id, name.trim(), id])
        if (duplicate_category.rows.length > 0) {
            return res.status(409).json({ message: "Category already exists." })
        }
        // keep the existing image
        let image_url = category.image_url
        let image_public_id = category.image_public_id
        // upload a new image if selected
        if (req.file) {
            const image = await uploadImage(req.file)

            image_url = image.image_url
            image_public_id = image.image_public_id
            new_image_public_id = image.image_public_id
        }
        // update the category information
        const result = await pool.query(`UPDATE categories SET name = $1, description = $2, image_url = $3, image_public_id = $4
            WHERE id = $5 RETURNING *`,
            [name.trim(), description?.trim() || null, image_url, image_public_id, id])
        if (result.rows.length === 0) {
            if (new_image_public_id) {
                await deleteImage(new_image_public_id).catch(console.log)
            }
            return res.status(404).json({ message: "Category not found." })
        }
        new_image_public_id = null
        // delete the old image after a successful update
        if (req.file && category.image_public_id) {
            await deleteImage(category.image_public_id).catch(console.log)
        }
        return res.status(200).json({ message: "Category updated successfully.", category: result.rows[0] })
    } catch (error) {
        // delete the new image if updating fails
        if (new_image_public_id) {
            await deleteImage(new_image_public_id).catch(console.log)
        }
        console.log(error)
        // check for duplicate categories
        if (error instanceof DatabaseError && error.code === "23505") {
            return res.status(409).json({ message: "Category already exists." })
        }
        return res.status(500).json({ message: "Could not update category." })
    }
}

export const deleteCategory = async (req: Request, res: Response) => {
    try {
        const id = toNumber(req.params.id)
        // check if the category id is valid
        if (!isValidId(id)) {
            return res.status(400).json({ message: "Invalid category ID." })
        }
        // check if the category contains menu items
        const menu_items = await pool.query("SELECT id FROM menu_items WHERE category_id = $1", [id])
        if (menu_items.rows.length > 0) {
            return res.status(409).json({ message: "Cannot delete a category that contains menu items." })
        }
        // delete the category and return its image public id
        const result = await pool.query("DELETE FROM categories WHERE id = $1 RETURNING id, image_public_id", [id])
        // check if the category exists
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Category not found." })
        }
        // delete the category image from cloudinary
        if (result.rows[0].image_public_id) {
            await deleteImage(result.rows[0].image_public_id).catch(console.log)
        }
        return res.status(200).json({ message: "Category deleted successfully." })
    } catch (error) {
        console.log(error)
        if (error instanceof DatabaseError && error.code === "23503") {
            return res.status(409).json({ message: "Cannot delete a category that contains menu items." })
        }
        return res.status(500).json({ message: "Could not delete category." })
    }
}
