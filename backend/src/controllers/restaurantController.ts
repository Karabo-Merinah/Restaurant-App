import { Request, Response } from "express"
import pool from "../config/db"
import { RestaurantDetails } from "../types/restaurant"

export const getRestaurant = async (req: Request, res: Response) => {
    try {
        // get the restaurant information from the database
        const result = await pool.query("SELECT * FROM restaurants" )
        // check if the restaurant exists
        if (result.rows.length === 0) {
            return res.status(404).json({message: "Restaurant not found." })
        }
        return res.status(200).json({restaurant: result.rows[0] })
    }
    catch (error) {
        console.log(error)

        return res.status(500).json({message: "Could not retrieve restaurant information." })
    }
}