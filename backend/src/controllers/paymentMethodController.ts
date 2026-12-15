import { Request, Response } from "express"
import { DatabaseError } from "pg"
import pool from "../config/db"
import { PaymentMethodDetails } from "../types/paymentMethod"

export const getPaymentMethods = async (req: Request, res: Response) => {
    try {
        const user_id = res.locals.userId
        // get payment methods belonging to the logged-in user
        const result = await pool.query(
            `SELECT * FROM payment_methods  WHERE user_id = $1 ORDER BY is_default DESC, id DESC`, [user_id])
        return res.status(200).json(result.rows)

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve payment methods." })
    }
}