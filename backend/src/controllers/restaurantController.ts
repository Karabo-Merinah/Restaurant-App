import { Request, Response } from "express"
import pool from "../config/db"
import { RestaurantDetails } from "../types/restaurant"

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

        // Save the restaurant information
        const result = await pool.query(`INSERT INTO restaurants (name, description, address, phone_number, email, opening_time, closing_time)
            VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [name, description, address, phone_number, email, opening_time, closing_time])
        return res.status(201).json({ message: "Restaurant created successfully.", restaurant: result.rows[0] })
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not create restaurant." })
    }
}

export const updateRestaurant = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id)
        // check if the restaurant ID is valid
        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({ message: "Invalid restaurant ID." })
        }
        const { name, description, address, phone_number, email, opening_time, closing_time }: RestaurantDetails = req.body
        // check if the required fields are filled in
        if (!name || !address || !phone_number || !email || !opening_time || !closing_time) {
            return res.status(400).json({ message: "Please fill in all required fields." })
        }

        // update the restaurant information
        const result = await pool.query(`UPDATE restaurants SET name = $1,description = $2,address = $3,phone_number = $4,email = $5,opening_time = $6,closing_time = $7
            WHERE id = $8 RETURNING *`,
            [name, description, address, phone_number, email, opening_time, closing_time, id]
        )
        // check if the restaurant exists
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Restaurant not found." })
        }
        return res.status(200).json({ message: "Restaurant updated successfully.", restaurant: result.rows[0] })
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not update restaurant information." })
    }
}