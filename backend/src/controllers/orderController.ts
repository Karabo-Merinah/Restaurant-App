import { Request, Response } from "express"
import pool from "../config/db"
import { CheckoutDetails } from "../types/order"

// get customer details for checkout
export const getCheckoutDetails = async (req: Request, res: Response) => {
    try {
        const user_id = res.locals.userId
        // get customer details
        const user = await pool.query(`SELECT id, first_name, last_name, email, phone_number, address FROM users WHERE id = $1`,
            [user_id]
        )
        if (user.rows.length === 0) {
            return res.status(404).json({ message: "User not found." })
        }
        // get saved payment methods
        const paymentMethods = await pool.query(`SELECT id, cardholder_name, card_type, last_four_digits,expiry_month, expiry_year, is_default
             FROM payment_methods WHERE user_id = $1 ORDER BY is_default DESC, id DESC`,
            [user_id]
        )
        return res.status(200).json({ user: user.rows[0], payment_methods: paymentMethods.rows })

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve checkout details." })
    }
}

// calculate the total price of the order
export const calculateOrderTotal = async (req: Request, res: Response) => {
    try {
        if (!req.body) {
            return res.status(400).json({ message: "Request body is required." })
        }
        const { restaurant_id, items }: CheckoutDetails = req.body

        // validate restaurant ID
        if (!Number.isInteger(restaurant_id) || restaurant_id <= 0) {
            return res.status(400).json({ message: "Invalid restaurant ID." })
        }

        // check if the cart has items
        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ message: "Your cart is empty." })
        }

        // check if the restaurant exists
        const restaurant = await pool.query("SELECT id FROM restaurants WHERE id = $1", [restaurant_id]
        )

        if (restaurant.rows.length === 0) {
            return res.status(404).json({ message: "Restaurant not found." })
        }

        let subtotal = 0
        const orderItems = []

        // calculate the price of each item
        for (const item of items) {
            if (!item || typeof item !== "object") {
                return res.status(400).json({ message: "Invalid cart item." })
            }

            if (!Number.isInteger(item.menu_item_id) || item.menu_item_id <= 0) {
                return res.status(400).json({ message: "Invalid menu item ID." })
            }

            if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
                return res.status(400).json({ message: "Invalid item quantity." })
            }

            // check if sides and extras are arrays
            if (!Array.isArray(item.sides) || !Array.isArray(item.extras)) {
                return res.status(400).json({ message: "Invalid sides or extras." })
            }

            // allow a maximum of two included sides
            if (item.sides.length > 2) {
                return res.status(400).json({ message: "You can only select up to two included sides." })
            }

            // prevent duplicate sides and extras
            if (new Set(item.sides).size !== item.sides.length || new Set(item.extras).size !== item.extras.length) {
                return res.status(400).json({ message: "Duplicate sides or extras are not allowed." })
            }
            // get the menu item and its price
            const menuItem = await pool.query(`SELECT menu_items.id, menu_items.name, menu_items.price  FROM menu_items JOIN categories ON menu_items.category_id = categories.id
                 WHERE menu_items.id = $1  AND categories.restaurant_id = $2 AND menu_items.is_available = true`,
                [item.menu_item_id, restaurant_id]
            )

            if (menuItem.rows.length === 0) {
                return res.status(404).json({ message: "Menu item not found or unavailable." })
            }

            const food = menuItem.rows[0]

            // work with cents to avoid decimal calculation errors
            const basePrice = Math.round(Number(food.price) * 100)

            let extrasTotal = 0

            const selectedSides = []
            const selectedExtras = []

            // validate selected sides
            for (const side_id of item.sides) {

                if (!Number.isInteger(side_id) || side_id <= 0) {
                    return res.status(400).json({ message: "Invalid side ID." })
                }
                const side = await pool.query(`SELECT sides.id, sides.name FROM sides JOIN menu_item_sides ON sides.id = menu_item_sides.side_id
                     WHERE sides.id = $1 AND menu_item_sides.menu_item_id = $2 AND sides.is_available = true`,
                    [side_id, item.menu_item_id]
                )
                if (side.rows.length === 0) {
                    return res.status(400).json({ message: "Selected side is unavailable for this meal." })
                }
                // included sides do not increase the price
                selectedSides.push({ id: side.rows[0].id, name: side.rows[0].name, price: 0 })
            }
            // validate selected extras and calculate their prices
            for (const extra_id of item.extras) {
                if (!Number.isInteger(extra_id) || extra_id <= 0) {
                    return res.status(400).json({ message: "Invalid extra ID." })
                }
                const extra = await pool.query(`SELECT extras.id, extras.name, extras.price FROM extras  JOIN menu_item_extras ON extras.id = menu_item_extras.extra_id
                     WHERE extras.id = $1 AND menu_item_extras.menu_item_id = $2 AND extras.is_available = true`,
                    [extra_id, item.menu_item_id]
                )
                if (extra.rows.length === 0) {
                    return res.status(400).json({ message: "Selected extra is unavailable for this meal." })
                }
                const extraPrice = Math.round(Number(extra.rows[0].price) * 100)
                extrasTotal += extraPrice
                selectedExtras.push({ id: extra.rows[0].id, name: extra.rows[0].name, price: extraPrice / 100 })
            }

            // calculate the price including extras and quantity
            const unitPrice = basePrice + extrasTotal
            const totalPrice = unitPrice * item.quantity

            subtotal += totalPrice
            orderItems.push({
                menu_item_id: food.id, item_name: food.name,
                quantity: item.quantity,
                price: basePrice / 100,
                extras_total: extrasTotal / 100,
                unit_price: unitPrice / 100,
                total_price: totalPrice / 100,
                sides: selectedSides,
                extras: selectedExtras,
                special_instructions: item.special_instructions || ""
            })
        }
        // delivery charge 
        const delivery_fee = 25
        const total_amount = subtotal + delivery_fee
        return res.status(200).json({
            restaurant_id, items: orderItems, subtotal: subtotal / 100, delivery_fee: delivery_fee / 100, total_amount: total_amount / 100
        })

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not calculate order total." })
    }
}