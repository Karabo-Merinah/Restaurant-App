import { Request, Response } from "express"
import { DatabaseError } from "pg"
import pool from "../config/db"
import { PaymentMethodDetails } from "../types/paymentMethod"
import { isValidId, isCardExpired, toNumber } from "../utils/validation"

const validatePaymentDetails = ({ cardholder_name, card_type, last_four_digits, expiry_month, expiry_year }: PaymentMethodDetails): string => {
    // validate card details
    if (typeof cardholder_name !== "string" || !cardholder_name.trim() || cardholder_name.trim().length > 150 || typeof card_type !== "string" || !card_type.trim() || card_type.trim().length > 50) {
        return "Card details are required."
    }

    // validate the last four digits
    if (typeof last_four_digits !== "string" || last_four_digits.length !== 4 || !last_four_digits.split("").every(digit => digit >= "0" && digit <= "9")) {
        return "Invalid card digits."
    }

    // validate expiry date
    if (!Number.isInteger(expiry_month) || expiry_month < 1 || expiry_month > 12 || !Number.isInteger(expiry_year) || expiry_year > 2147483647 || isCardExpired(expiry_month, expiry_year)) {
        return "Invalid expiry date."
    }

    return ""
}

export const addPaymentMethod = async (req: Request, res: Response) => {
    try {
        const user_id = res.locals.userId

        // check if the request body is provided
        if (!req.body) {
            return res.status(400).json({ message: "Request body is required." })
        }
        const { cardholder_name, card_type, last_four_digits, expiry_month, expiry_year }: PaymentMethodDetails = req.body
        // validate the card details
        const validationError = validatePaymentDetails({ cardholder_name, card_type, last_four_digits, expiry_month, expiry_year })

        if (validationError) {
            return res.status(400).json({ message: validationError })
        }

        // save payment method
        const result = await pool.query(`INSERT INTO payment_methods (user_id, cardholder_name, card_type, last_four_digits, expiry_month, expiry_year, is_default)
            VALUES ($1, $2, $3, $4, $5, $6, false) RETURNING *`,
            [user_id,cardholder_name.trim(),card_type.trim(),last_four_digits,expiry_month,expiry_year ])
        return res.status(201).json({ message: "Payment method added successfully.", payment_method: result.rows[0] })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not add payment method." })
    }
}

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

export const getPaymentMethodById = async (req: Request, res: Response) => {
    try {
        const id = toNumber(req.params.id)
        const user_id = res.locals.userId

        // check if the payment method id is valid
        if (!isValidId(id)) {
            return res.status(400).json({ message: "Invalid payment method ID." })
        }
        // get payment method belonging to the user
        const result = await pool.query("SELECT * FROM payment_methods WHERE id = $1 AND user_id = $2", [id, user_id] )
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Payment method not found." })
        }
        return res.status(200).json(result.rows[0])
    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve payment method." })
    }
}

export const updatePaymentMethod = async (req: Request, res: Response) => {
    try {
        const id = toNumber(req.params.id)
        const user_id = res.locals.userId

        // check if the payment method id is valid
        if (!isValidId(id)) {
            return res.status(400).json({ message: "Invalid payment method ID." })
        }
        // check if the request body is provided
        if (!req.body) {
            return res.status(400).json({ message: "Request body is required." })
        }
        const { cardholder_name, card_type, last_four_digits, expiry_month, expiry_year }: PaymentMethodDetails = req.body
        // validate the card details
        const validationError = validatePaymentDetails({ cardholder_name, card_type, last_four_digits, expiry_month, expiry_year })

        if (validationError) {
            return res.status(400).json({ message: validationError })
        }

        // update payment method
        const result = await pool.query(`UPDATE payment_methods SET cardholder_name = $1, card_type = $2, last_four_digits = $3, expiry_month = $4, expiry_year = $5
             WHERE id = $6 AND user_id = $7 RETURNING *`,
            [cardholder_name.trim(),card_type.trim(),last_four_digits,expiry_month,expiry_year,id,user_id])
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Payment method not found." })
        }
        return res.status(200).json({ message: "Payment method updated successfully.", payment_method: result.rows[0]})
    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not update payment method." })
    }
}

export const deletePaymentMethod = async (req: Request, res: Response) => {
    try {
        const id = toNumber(req.params.id)
        const user_id = res.locals.userId

        // check if the payment method id is valid
        if (!isValidId(id)) {
            return res.status(400).json({ message: "Invalid payment method ID." })
        }
        // delete payment method belonging to the user
        const result = await pool.query(`DELETE FROM payment_methods WHERE id = $1 AND user_id = $2 RETURNING id`,
            [id, user_id])
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Payment method not found." })
        }
        return res.status(200).json({ message: "Payment method deleted successfully." })

    } catch (error) {
        console.log(error)
        if (error instanceof DatabaseError && error.code === "23503") {
            return res.status(409).json({ message: "Payment method is linked to an existing order." })
        }
        return res.status(500).json({ message: "Could not delete payment method." })
    }
}

export const setDefaultPaymentMethod = async (req: Request, res: Response) => {
    const id = toNumber(req.params.id)
    const user_id = res.locals.userId
    // check if the payment method id is valid
    if (!isValidId(id)) {
        return res.status(400).json({ message: "Invalid payment method ID." })
    }
    const client = await pool.connect().catch(error => {
        console.log(error)
        return null
    })

    if (!client) {
        return res.status(500).json({ message: "Database connection failed." })
    }

    let discardClient = false

    try {
        await client.query("BEGIN")
        // prevent simultaneous default card changes
        await client.query("SELECT id FROM users WHERE id = $1 FOR UPDATE", [user_id])

        const paymentMethod = await client.query("SELECT id FROM payment_methods WHERE id = $1 AND user_id = $2 FOR UPDATE", [id, user_id])

        if (paymentMethod.rows.length === 0) {
            await client.query("ROLLBACK")
            return res.status(404).json({ message: "Payment method not found." })
        }

        // remove the previous default card
        await client.query("UPDATE payment_methods SET is_default = false WHERE user_id = $1", [user_id])
        // set the selected card as default
        const result = await client.query(`UPDATE payment_methods SET is_default = true WHERE id = $1 AND user_id = $2  RETURNING *`,
            [id, user_id])

        await client.query("COMMIT")
        return res.status(200).json({ message: "Default payment method updated successfully.", payment_method: result.rows[0] })
    } catch (error) {
        await client.query("ROLLBACK").catch(rollbackError => {
            console.error(rollbackError)
            discardClient = true
        })
        console.log(error)
        return res.status(500).json({ message: "Could not update default payment method." })
    } finally {
        client.release(discardClient)
    }
}
