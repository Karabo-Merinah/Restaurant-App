import { Request, Response } from "express"
import { DatabaseError } from "pg"
import pool from "../config/db"
import { ExtraDetails } from "../types/extra"

// Create an extra
export const createExtra = async (req: Request, res: Response) => {
    try {
        // check if the request body is provided
        if (!req.body) {
            return res.status(400).json({ message: "Please provide extra details." })
        }
        const { name, price, is_available }: ExtraDetails = req.body
        // validate the extra name
        if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
            return res.status(400).json({ message: "Please provide a valid extra name." })
        }

        // validate the price
        if (typeof price !== "number" || !Number.isFinite(price) || price < 0 || price > 99999999.99) {
            return res.status(400).json({ message: "Please provide a valid price." })
        }

        // validate availability
        if (typeof is_available !== "boolean") {
            return res.status(400).json({ message: "Availability must be true or false." })
        }

        // check if the extra already exists
        const existing_extra = await pool.query("SELECT id FROM extras WHERE LOWER(name) = LOWER($1)", [name.trim()]
        )

        if (existing_extra.rows.length > 0) {
            return res.status(409).json({ message: "Extra already exists." })
        }

        // add the extra to the database
        const result = await pool.query(`INSERT INTO extras (name, price, is_available) VALUES ($1, $2, $3) RETURNING *`, [name.trim(), price, is_available]
        )

        return res.status(201).json({ message: "Extra created successfully.", extra: result.rows[0] })
    }
    catch (error) {
        console.log(error)

        // prevent concurrent duplicate entries
        if (error instanceof DatabaseError && error.code === "23505") {
            return res.status(409).json({ message: "Extra already exists." })
        }
        return res.status(500).json({ message: "Could not create extra." })
    }
}

// Retrieve all extras
export const getExtras = async (req: Request, res: Response) => {
    try {
        // retrieve all extras from the database
        const result = await pool.query("SELECT * FROM extras ORDER BY name ASC")
        return res.status(200).json({ extras: result.rows })
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve extras." })
    }
}
// Retrieve an extra by ID
export const getExtraById = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id)
        // validate the extra ID
        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({ message: "Invalid extra ID." })
        }
        // retrieve the extra
        const result = await pool.query("SELECT * FROM extras WHERE id = $1", [id])
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Extra not found." })
        }
        return res.status(200).json({ extra: result.rows[0] })
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve extra." })
    }
}

// Update an extra
export const updateExtra = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id)
        // validate the extra ID
        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({ message: "Invalid extra ID." })
        }
        // check if the request body is provided
        if (!req.body) {
            return res.status(400).json({ message: "Please provide extra details." })
        }
        const { name, price, is_available }: ExtraDetails = req.body

        // validate the extra name
        if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
            return res.status(400).json({ message: "Please provide a valid extra name." })
        }
        // validate the price
        if (typeof price !== "number" || !Number.isFinite(price) || price < 0 || price > 99999999.99) {
            return res.status(400).json({ message: "Please provide a valid price." })
        }
        // validate availability
        if (typeof is_available !== "boolean") {
            return res.status(400).json({ message: "Availability must be true or false." })
        }
        // check if the extra exists
        const extra = await pool.query("SELECT id FROM extras WHERE id = $1", [id])
        if (extra.rows.length === 0) {
            return res.status(404).json({ message: "Extra not found." })
        }
        // check if another extra has the same name
        const existing_extra = await pool.query("SELECT id FROM extras WHERE LOWER(name) = LOWER($1) AND id != $2", [name.trim(), id]
        )
        if (existing_extra.rows.length > 0) {
            return res.status(409).json({ message: "Extra already exists." })
        }
        // update the extra details
        const result = await pool.query(`UPDATE extras SET name = $1, price = $2, is_available = $3 WHERE id = $4 RETURNING *`,
            [name.trim(), price, is_available, id]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Extra not found." })
        }
        return res.status(200).json({ message: "Extra updated successfully.", extra: result.rows[0] })
    }
    catch (error) {
        console.log(error)

        // prevent concurrent duplicate entries
        if (error instanceof DatabaseError && error.code === "23505") {
            return res.status(409).json({ message: "Extra already exists." })
        }
        return res.status(500).json({ message: "Could not update extra." })
    }
}

// Delete an extra
export const deleteExtra = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id)
        // validate the extra ID
        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({ message: "Invalid extra ID." })
        }
        // delete the extra
        const result = await pool.query("DELETE FROM extras WHERE id = $1 RETURNING id", [id])
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Extra not found." })
        }
        return res.status(200).json({ message: "Extra deleted successfully." })
    }
    catch (error) {
        console.log(error)
        // handle foreign key constraint errors
        if (error instanceof DatabaseError && error.code === "23503") {
            return res.status(409).json({ message: "Cannot delete this extra because it is still referenced." })
        }
        return res.status(500).json({ message: "Could not delete extra." })
    }
}

// Update extra availability
export const updateExtraAvailability = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id)
        // validate the extra ID
        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({ message: "Invalid extra ID." })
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
        // update the extra availability
        const result = await pool.query(`UPDATE extras SET is_available = $1 WHERE id = $2 RETURNING *`,[is_available, id])
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Extra not found." })
        }
        return res.status(200).json({message: "Extra availability updated successfully.",extra: result.rows[0]})
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({message: "Could not update extra availability."})
    }
}