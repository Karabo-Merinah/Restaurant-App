import { Request, Response } from "express"
import { randomUUID } from "crypto"
import pool from "../config/db"
import { isValidId, toNumber } from "../utils/validation"

// initialize payment for an order
export const initializePayment = async (req: Request, res: Response) => {
    const id = toNumber(req.params.id)
    const user_id = res.locals.userId
    const secretKey = process.env.PAYSTACK_SECRET_KEY

    // check if the order id is valid
    if (!isValidId(id)) {
        return res.status(400).json({ message: "Invalid order ID." })
    }

    if (!secretKey || !secretKey.startsWith("sk_test_")) {
        return res.status(500).json({ message: "Paystack test key is not configured." })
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

        // get the order belonging to the logged-in user
        const result = await client.query(`SELECT orders.*, users.email FROM orders JOIN users ON orders.user_id = users.id WHERE orders.id = $1 AND orders.user_id = $2 FOR UPDATE OF orders`,
            [id, user_id])

        if (result.rows.length === 0) {
            await client.query("ROLLBACK")
            return res.status(404).json({ message: "Order not found." })
        }

        const order = result.rows[0]

        // check if the order can be paid
        if (order.status !== "pending" || order.payment_status !== "pending") {
            await client.query("ROLLBACK")
            return res.status(400).json({ message: "This order cannot be paid." })
        }

        // return the existing payment link
        if (order.payment_reference && order.payment_url) {
            await client.query("COMMIT")
            return res.status(200).json({ authorization_url: order.payment_url, reference: order.payment_reference })
        }

        // convert the total amount to cents
        const amount = Math.round(Number(order.total_amount) * 100)

        if (!Number.isSafeInteger(amount) || amount < 100) {
            await client.query("ROLLBACK")
            return res.status(400).json({ message: "Invalid payment amount." })
        }

        // generate a unique payment reference
        const reference = `terra-${order.id}-${randomUUID()}`

        // initialize paystack test payment
        const response = await fetch("https://api.paystack.co/transaction/initialize", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${secretKey}`, "Content-Type": "application/json"
            },
            body: JSON.stringify({ email: order.email, amount, currency: "ZAR", reference, channels: ["card"] }),
            signal: AbortSignal.timeout(15000)
        })

        const payment = await response.json()
        if (!response.ok || !payment?.status || !payment.data?.authorization_url || payment.data.reference !== reference) {
            await client.query("ROLLBACK")
            return res.status(502).json({ message: "Could not initialize payment." })
        }
        // save the payment reference and checkout link
        await client.query(`UPDATE orders SET payment_reference = $1, payment_url = $2 WHERE id = $3`,
            [reference, payment.data.authorization_url, id])
        await client.query("COMMIT")
        return res.status(200).json({
            message: "Payment initialized successfully.", authorization_url: payment.data.authorization_url, reference
        })

    } catch (error) {
        await client.query("ROLLBACK").catch(rollbackError => {
            console.error(rollbackError)
            discardClient = true
        })
        console.log(error)
        return res.status(500).json({ message: "Could not initialize payment." })

    } finally {
        client.release(discardClient)
    }
}

// verify an order payment
export const verifyPayment = async (req: Request, res: Response) => {
    try {
        const id = toNumber(req.params.id)
        const user_id = res.locals.userId
        const secretKey = process.env.PAYSTACK_SECRET_KEY

        // check if the order id is valid
        if (!isValidId(id)) {
            return res.status(400).json({ message: "Invalid order ID." })
        }
        if (!secretKey || !secretKey.startsWith("sk_test_")) {
            return res.status(500).json({ message: "Paystack test key is not configured." })
        }
        // get the order belonging to the user
        const result = await pool.query("SELECT * FROM orders WHERE id = $1 AND user_id = $2", [id, user_id])

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Order not found." })
        }

        const order = result.rows[0]
        // check if the payment has already been verified
        if (order.payment_status === "paid") {
            return res.status(200).json({ message: "Payment already verified.", order })
        }

        if (!order.payment_reference) {
            return res.status(400).json({ message: "Payment has not been initialized." })
        }

        // verify payment with paystack
        const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(order.payment_reference)}`,
            {
                method: "GET", headers: { Authorization: `Bearer ${secretKey}` },
                signal: AbortSignal.timeout(15000)
            }
        )

        const payment = await response.json()
        if (!response.ok || !payment?.status || !payment.data) {
            return res.status(502).json({ message: "Could not verify payment." })
        }
        // check if the transaction was successful
        if (payment.data.status !== "success") {
            return res.status(400).json({ message: "Payment has not been completed." })
        }
        // calculate the expected amount in cents
        const expectedAmount = Math.round(Number(order.total_amount) * 100)
        // validate the payment details
        if (payment.data.amount !== expectedAmount || payment.data.currency !== "ZAR" || payment.data.reference !== order.payment_reference || payment.data.domain !== "test") {
            return res.status(400).json({ message: "Payment details do not match the order." })
        }
        // update the payment status
        const updatedOrder = await pool.query(`UPDATE orders SET payment_status = 'paid', paid_at = NOW()  WHERE id = $1 AND user_id = $2 AND payment_reference = $3
             AND payment_status = 'pending' AND status = 'pending' RETURNING *`,
            [id, user_id, order.payment_reference])

        // check if the payment was verified by another request
        if (updatedOrder.rows.length === 0) {
            const existingOrder = await pool.query("SELECT * FROM orders WHERE id = $1 AND user_id = $2", [id, user_id])
            if (existingOrder.rows[0]?.payment_status === "paid") {
                return res.status(200).json({ message: "Payment already verified.", order: existingOrder.rows[0] })
            }
            return res.status(409).json({ message: "Order has changed. Payment requires review." })
        }
        return res.status(200).json({ message: "Payment verified successfully.", order: updatedOrder.rows[0] })

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not verify payment." })
    }
}
