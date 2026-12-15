import { Request, Response } from "express"
import { DatabaseError } from "pg"
import pool from "../config/db"
import { SideDetails } from "../types/side"

export const createSide = async (req: Request, res: Response) => {
    try {
        // check if the request body is provided
        if (!req.body) {
            return res.status(400).json({ message: "Please provide side details." })
        }
        const { name, price, is_available }: SideDetails = req.body
        // validate the side name
        if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
            return res.status(400).json({ message: "Please provide a valid side name." })
        }
        // validate the price
        if (typeof price !== "number" || !Number.isFinite(price) || price < 0 || price > 99999999.99) {
            return res.status(400).json({ message: "Please provide a valid price." })
        }
        // validate availability
        if (typeof is_available !== "boolean") {
            return res.status(400).json({ message: "Availability must be true or false." })
        }
        // check if the side already exists
        const existing_side = await pool.query("SELECT id FROM sides WHERE LOWER(name) = LOWER($1)", [name.trim()]
        )
        if (existing_side.rows.length > 0) {
            return res.status(409).json({ message: "Side already exists." })
        }
        // add the side to the database
        const result = await pool.query(`INSERT INTO sides (name, price, is_available) VALUES ($1, $2, $3) RETURNING *`,
            [name.trim(), price, is_available]
        )
        return res.status(201).json({ message: "Side created successfully.", side: result.rows[0] })
    }
    catch (error) {
        console.log(error)
        // prevent concurrent duplicate entries
        if (error instanceof DatabaseError && error.code === "23505") {
            return res.status(409).json({ message: "Side already exists." })
        }
        return res.status(500).json({ message: "Could not create side." })
    }
}

export const getSides = async (req: Request, res: Response) => {
    try {
        // retrieve all sides from the database
        const result = await pool.query("SELECT * FROM sides ORDER BY name ASC")
        return res.status(200).json({ sides: result.rows })
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve sides." })
    }
}

export const getSideById = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id)
        // validate the side ID
        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({ message: "Invalid side ID." })
        }
        // retrieve the side
        const result = await pool.query("SELECT * FROM sides WHERE id = $1", [id] )

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Side not found." })
        }

        return res.status(200).json({ side: result.rows[0] })
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve side." })
    }
}

export const updateSide = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id)

        // validate the side ID
        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({ message: "Invalid side ID." })
        }

        // check if the request body is provided
        if (!req.body) {
            return res.status(400).json({ message: "Please provide side details." })
        }

        const { name, price, is_available }: SideDetails = req.body

        // validate the side name
        if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
            return res.status(400).json({ message: "Please provide a valid side name." })
        }

        // validate the price
        if (typeof price !== "number" || !Number.isFinite(price) || price < 0 || price > 99999999.99) {
            return res.status(400).json({ message: "Please provide a valid price." })
        }

        // validate availability
        if (typeof is_available !== "boolean") {
            return res.status(400).json({ message: "Availability must be true or false." })
        }

        // check if the side exists
        const side = await pool.query("SELECT id FROM sides WHERE id = $1", [id]
        )

        if (side.rows.length === 0) {
            return res.status(404).json({ message: "Side not found." })
        }

        // check if another side has the same name
        const existing_side = await pool.query( "SELECT id FROM sides WHERE LOWER(name) = LOWER($1) AND id != $2", [name.trim(), id]
        )

        if (existing_side.rows.length > 0) {
            return res.status(409).json({ message: "Side already exists." })
        }
        // update the side details
        const result = await pool.query( `UPDATE sides  SET name = $1, price = $2, is_available = $3  WHERE id = $4 RETURNING *`,
            [name.trim(), price, is_available, id]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Side not found." })
        }

        return res.status(200).json({message: "Side updated successfully.",side: result.rows[0]})
    }
    catch (error) {
        console.log(error)
        // prevent concurrent duplicate entries
        if (error instanceof DatabaseError && error.code === "23505") {
            return res.status(409).json({ message: "Side already exists." })
        }
        return res.status(500).json({ message: "Could not update side." })
    }
}

export const deleteSide = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id)

        // validate the side ID
        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({ message: "Invalid side ID." })
        }
        // delete the side
        const result = await pool.query("DELETE FROM sides WHERE id = $1 RETURNING id", [id])
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Side not found." })
        }
        return res.status(200).json({message: "Side deleted successfully." })
    }
    catch (error) {
        console.log(error)
        // handle foreign key constraint errors
        if (error instanceof DatabaseError && error.code === "23503") {
            return res.status(409).json({message: "Cannot delete this side because it is still referenced."})
        }
        return res.status(500).json({ message: "Could not delete side." })
    }
}

export const updateSideAvailability = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id)

        // validate the side ID
        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({ message: "Invalid side ID." })
        }
        // check if the request body is provided
        if (!req.body) {
            return res.status(400).json({ message: "Please provide availability." })
        }
        const { is_available } = req.body
        // validate availability
        if (typeof is_available !== "boolean") {
            return res.status(400).json({ message: "Availability must be true or false." })
        }
        // update the side availability
        const result = await pool.query(`UPDATE sides SET is_available = $1  WHERE id = $2 RETURNING *`,[is_available, id]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Side not found." })
        }

        return res.status(200).json({message: "Side availability updated successfully.",side: result.rows[0]})
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({message: "Could not update side availability." })
    }
}