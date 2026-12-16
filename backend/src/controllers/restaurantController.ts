import { Request, Response } from "express"
import pool from "../config/db"
import { RestaurantDetails } from "../types/restaurant"
import { uploadImage, deleteImage } from "../services/imageService"

export const getRestaurant = async (req: Request, res: Response) => {
    try {
        // get the restaurant information from the database
        const result = await pool.query("SELECT * FROM restaurants")
        // check if the restaurant exists
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Restaurant not found." })
        }
        return res.status(200).json({ restaurant: result.rows[0] })
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve restaurant information." })
    }
}

export const createRestaurant = async (req: Request, res: Response) => {
    let image_url = null
    let image_public_id = null

    try {
        const { name, description, address, phone_number, email, opening_time, closing_time }: RestaurantDetails = req.body

        // check if the required fields are filled in
        if (!name || !address || !phone_number || !email || !opening_time || !closing_time) {
            return res.status(400).json({ message: "Please fill in all required fields." })
        }
        // check if the restaurant already exists
        const existing_restaurant = await pool.query("SELECT id FROM restaurants")
        if (existing_restaurant.rows.length > 0) {
            return res.status(409).json({ message: "Restaurant already exists." })
        }
        // check if an image was selected
        if (!req.file) {
            return res.status(400).json({ message: "Please select a restaurant image." })
        }
        // upload the image to cloudinary
        const image = await uploadImage(req.file)
        image_url = image.image_url
        image_public_id = image.image_public_id
        // save the restaurant information
        const result = await pool.query(`INSERT INTO restaurants (name, description, address, phone_number, email, opening_time, closing_time, image_url, image_public_id)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
            [name, description, address, phone_number, email, opening_time, closing_time, image_url, image_public_id])
        return res.status(201).json({ message: "Restaurant created successfully.", restaurant: result.rows[0] })
    }
    catch (error) {
        // delete the uploaded image if saving fails
        if (image_public_id) {
            await deleteImage(image_public_id).catch(console.log)
        }
        console.log(error)
        return res.status(500).json({ message: "Could not create restaurant." })
    }
}

export const updateRestaurant = async (req: Request, res: Response) => {
    let new_image_public_id = null
    try {
        const id = Number(req.params.id)
        // check if the restaurant ID is valid
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: "Invalid restaurant ID." })
        }
        const { name, description, address, phone_number, email, opening_time, closing_time }: RestaurantDetails = req.body
        // check if the required fields are filled in
        if (!name || !address || !phone_number || !email || !opening_time || !closing_time) {
            return res.status(400).json({ message: "Please fill in all required fields." })
        }
        // check if the restaurant exists
        const existing_restaurant = await pool.query("SELECT * FROM restaurants WHERE id = $1", [id])
        if (existing_restaurant.rows.length === 0) {
            return res.status(404).json({ message: "Restaurant not found." })
        }
        const restaurant = existing_restaurant.rows[0]
        // keep the existing image
        let image_url = restaurant.image_url
        let image_public_id = restaurant.image_public_id
        // upload a new image if selected
        if (req.file) {
            const image = await uploadImage(req.file)
            image_url = image.image_url
            image_public_id = image.image_public_id
            new_image_public_id = image.image_public_id
        }
        // update the restaurant information
        const result = await pool.query(`UPDATE restaurants SET name = $1, description = $2, address = $3, phone_number = $4, email = $5, opening_time = $6, closing_time = $7, image_url = $8, image_public_id = $9
            WHERE id = $10 RETURNING *`,
            [name, description, address, phone_number, email, opening_time, closing_time, image_url, image_public_id, id])
        if (result.rows.length === 0) {
            if (new_image_public_id) {
                await deleteImage(new_image_public_id).catch(console.log)
            }
            return res.status(404).json({ message: "Restaurant not found." })
        }
        // delete the old image after a successful update
        if (req.file && restaurant.image_public_id) {
            await deleteImage(restaurant.image_public_id).catch(console.log)
        }
        return res.status(200).json({ message: "Restaurant updated successfully.", restaurant: result.rows[0] })
    }
    catch (error) {
        // delete the new image if updating fails
        if (new_image_public_id) {
            await deleteImage(new_image_public_id).catch(console.log)
        }
        console.log(error)
        return res.status(500).json({ message: "Could not update restaurant information." })
    }
}