import { Request, Response } from "express"
import { Pool, PoolClient } from "pg"
import pool from "../config/db"
import { CheckoutDetails, PlaceOrderDetails } from "../types/order"
import { isValidId, isValidPhone, isCardExpired, toNumber, isValidCoordinates } from "../utils/validation"

// reusable function to calculate the order total
const calculateTotal = async ({ restaurant_id, items }: CheckoutDetails, db: Pool | PoolClient = pool) => {

    // check if the restaurant id is valid
    if (!isValidId(restaurant_id)) {
        return { error: "Invalid restaurant ID.", status: 400 }
    }
    // check if the cart has items
    if (!Array.isArray(items) || items.length === 0) {
        return { error: "Your cart is empty.", status: 400 }
    }
    // check if the restaurant exists
    const restaurant = await db.query("SELECT id FROM restaurants WHERE id = $1", [restaurant_id])

    if (restaurant.rows.length === 0) {
        return { error: "Restaurant not found.", status: 404 }
    }
    let subtotal = 0
    const orderItems = []

    // calculate the price of each item
    for (const item of items) {

        if (!item || typeof item !== "object") {
            return { error: "Invalid cart item.", status: 400 }
        }

        if (!isValidId(item.menu_item_id)) {
            return { error: "Invalid menu item ID.", status: 400 }
        }

        if (!isValidId(item.quantity)) {
            return { error: "Invalid item quantity.", status: 400 }
        }

        // check if sides and extras are arrays
        if (!Array.isArray(item.sides) || !Array.isArray(item.extras)) {
            return { error: "Invalid sides or extras.", status: 400 }
        }

        // allow a maximum of two included sides
        if (item.sides.length > 2) {
            return { error: "You can only select up to two included sides.", status: 400 }
        }

        // prevent duplicate sides and extras
        if (new Set(item.sides).size !== item.sides.length || new Set(item.extras).size !== item.extras.length) {
            return { error: "Duplicate sides or extras are not allowed.", status: 400 }
        }

        // validate special instructions
        if (item.special_instructions !== undefined && typeof item.special_instructions !== "string") {
            return { error: "Invalid special instructions.", status: 400 }
        }

        // get the menu item and its price
        const menuItem = await db.query(
            `SELECT menu_items.id, menu_items.name, menu_items.price
             FROM menu_items JOIN categories ON menu_items.category_id = categories.id
             WHERE menu_items.id = $1 AND categories.restaurant_id = $2 AND menu_items.is_available = true`,
            [item.menu_item_id, restaurant_id])

        if (menuItem.rows.length === 0) {
            return { error: "Menu item not found or unavailable.", status: 404 }
        }

        const food = menuItem.rows[0]

        // work with cents to avoid decimal calculation errors
        const basePrice = Math.round(Number(food.price) * 100)

        let extrasTotal = 0
        const selectedSides = []
        const selectedExtras = []

        // validate selected sides
        for (const side_id of item.sides) {

            if (!isValidId(side_id)) {
                return { error: "Invalid side ID.", status: 400 }
            }

            const side = await db.query(
                `SELECT sides.id, sides.name FROM sides
                 JOIN menu_item_sides ON sides.id = menu_item_sides.side_id
                 WHERE sides.id = $1 AND menu_item_sides.menu_item_id = $2 AND sides.is_available = true`,
                [side_id, item.menu_item_id])

            if (side.rows.length === 0) {
                return { error: "Selected side is unavailable for this meal.", status: 400 }
            }

            // included sides do not increase the price
            selectedSides.push({ id: side.rows[0].id, name: side.rows[0].name, price: 0 })
        }

        // validate selected extras and calculate their prices
        for (const extra_id of item.extras) {

            if (!isValidId(extra_id)) {
                return { error: "Invalid extra ID.", status: 400 }
            }

            const extra = await db.query(
                `SELECT extras.id, extras.name, extras.price FROM extras
                 JOIN menu_item_extras ON extras.id = menu_item_extras.extra_id
                 WHERE extras.id = $1 AND menu_item_extras.menu_item_id = $2 AND extras.is_available = true`,
                [extra_id, item.menu_item_id])
            if (extra.rows.length === 0) {
                return { error: "Selected extra is unavailable for this meal.", status: 400 }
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
            menu_item_id: food.id,
            item_name: food.name,
            quantity: item.quantity,
            price: basePrice / 100,
            extras_total: extrasTotal / 100,
            unit_price: unitPrice / 100,
            total_price: totalPrice / 100,
            sides: selectedSides,
            extras: selectedExtras,
            special_instructions: item.special_instructions || "" })
    }

    // delivery charge of r25 in cents
    const delivery_fee = 2500
    const total_amount = subtotal + delivery_fee

    // validate the order total
    if (!Number.isSafeInteger(total_amount) || total_amount > 9999999999) {
        return { error: "Order total is too large.", status: 400 }
    }

    return {
        restaurant_id,
        items: orderItems,
        subtotal: subtotal / 100,
        delivery_fee: delivery_fee / 100,
        total_amount: total_amount / 100
    }
}

// get customer details for checkout
export const getCheckoutDetails = async (req: Request, res: Response) => {
    try {
        const user_id = res.locals.userId

        // get customer details
        const user = await pool.query(
            `SELECT id, first_name, last_name, email, phone_number, address, latitude, longitude FROM users WHERE id = $1`,
            [user_id])

        if (user.rows.length === 0) {
            return res.status(404).json({ message: "User not found." })
        }

        // get saved payment methods
        const paymentMethods = await pool.query(
            `SELECT id, cardholder_name, card_type, last_four_digits, expiry_month, expiry_year, is_default
             FROM payment_methods WHERE user_id = $1 ORDER BY is_default DESC, id DESC`,
            [user_id])

        return res.status(200).json({ user: user.rows[0], payment_methods: paymentMethods.rows })

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve checkout details." })
    }
}

// calculate the total price of the order
export const calculateOrderTotal = async (req: Request, res: Response) => {
    try {
        // check if the request body is provided
        if (!req.body) {
            return res.status(400).json({ message: "Request body is required." })
        }

        const result = await calculateTotal(req.body)

        if ("error" in result) {
            return res.status(result.status || 400).json({ message: result.error })
        }

        return res.status(200).json(result)

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not calculate order total." })
    }
}

// place a new order
export const placeOrder = async (req: Request, res: Response) => {
    const user_id = res.locals.userId

    // check if the request body is provided
    if (!req.body) {
        return res.status(400).json({ message: "Request body is required." })
    }

    const { restaurant_id, payment_method_id, delivery_address, delivery_latitude, delivery_longitude, phone_number, items }: PlaceOrderDetails = req.body

    // validate payment method id
    if (!isValidId(payment_method_id)) {
        return res.status(400).json({ message: "Invalid payment method ID." })
    }

    // validate delivery address
    if (typeof delivery_address !== "string" || !delivery_address.trim()) {
        return res.status(400).json({ message: "Delivery address is required." })
    }

    // validate the selected delivery coordinates
    if (!isValidCoordinates(delivery_latitude, delivery_longitude)) {
        return res.status(400).json({ message: "Invalid delivery coordinates." })
    }

    // validate contact number
    if (!isValidPhone(phone_number)) {
        return res.status(400).json({ message: "Invalid contact number." })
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
        // start the transaction
        await client.query("BEGIN")

        // check if the payment method belongs to the user
        const paymentMethod = await client.query(
            `SELECT id, expiry_month, expiry_year FROM payment_methods
             WHERE id = $1 AND user_id = $2 FOR SHARE`,
            [payment_method_id, user_id])

        if (paymentMethod.rows.length === 0) {
            await client.query("ROLLBACK")
            return res.status(404).json({ message: "Payment method not found." })
        }

        // check if the selected card has expired
        const card = paymentMethod.rows[0]
        if (isCardExpired(card.expiry_month, card.expiry_year)) {
            await client.query("ROLLBACK")
            return res.status(400).json({ message: "Selected card has expired." })
        }

        // calculate the order using database prices
        const checkout = await calculateTotal({ restaurant_id, items }, client)

        if ("error" in checkout) {
            await client.query("ROLLBACK")
            return res.status(checkout.status || 400).json({ message: checkout.error })
        }

        // create the order with pending payment
        const orderResult = await client.query(
            `INSERT INTO orders
             (user_id, restaurant_id, payment_method_id, delivery_address, delivery_latitude, delivery_longitude, phone_number,
              subtotal, delivery_fee, total_amount, status, payment_status)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`,
            [user_id, restaurant_id, payment_method_id, delivery_address.trim(), delivery_latitude ?? null, delivery_longitude ?? null, phone_number,
             checkout.subtotal, checkout.delivery_fee, checkout.total_amount, "pending", "pending"])

        const order = orderResult.rows[0]

        // save each item in the order
        for (const item of checkout.items) {

            const orderItemResult = await client.query(
                `INSERT INTO order_items
                 (order_id, menu_item_id, item_name, quantity, price, total_price, special_instructions)
                 VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
                [order.id, item.menu_item_id, item.item_name, item.quantity, item.price, item.total_price, item.special_instructions])

            const order_item_id = orderItemResult.rows[0].id

            // save the selected sides
            for (const side of item.sides) {
                await client.query(
                    `INSERT INTO order_item_sides (order_item_id, side_id, side_name, price)
                     VALUES ($1, $2, $3, $4)`,
                    [order_item_id, side.id, side.name, side.price])
            }

            // save the selected extras
            for (const extra of item.extras) {
                await client.query(
                    `INSERT INTO order_item_extras (order_item_id, extra_id, extra_name, price)
                     VALUES ($1, $2, $3, $4)`,
                    [order_item_id, extra.id, extra.name, extra.price])
            }
        }

        // save all order details
        await client.query("COMMIT")

        return res.status(201).json({ message: "Order created successfully. Payment is pending.", order, items: checkout.items })
    } catch (error) {
        // undo all changes if something fails
        await client.query("ROLLBACK").catch(rollbackError => {
            console.error(rollbackError)
            discardClient = true
        })
        console.log(error)
        return res.status(500).json({ message: "Could not place order." })

    } finally {
        client.release(discardClient)
    }
}

// get the logged in user's order history
export const getUserOrders = async (req: Request, res: Response) => {
    try {
        const user_id = res.locals.userId

        const result = await pool.query(
            `SELECT orders.*, restaurants.name AS restaurant_name, restaurants.image_url AS restaurant_image
             FROM orders JOIN restaurants ON orders.restaurant_id = restaurants.id
             WHERE orders.user_id = $1 ORDER BY orders.created_at DESC`,
            [user_id])
        return res.status(200).json(result.rows)

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve order history." })
    }
}

// get complete order details
export const getOrderById = async (req: Request, res: Response) => {
    try {
        const id = toNumber(req.params.id)
        const user_id = res.locals.userId
        const role = res.locals.role

        // check if the order id is valid
        if (!isValidId(id)) {
            return res.status(400).json({ message: "Invalid order ID." })
        }

        // get order details
        const result = await pool.query(`SELECT orders.*, restaurants.name AS restaurant_name
             FROM orders JOIN restaurants ON orders.restaurant_id = restaurants.id
             WHERE orders.id = $1`,
            [id])

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Order not found." })
        }
        const order = result.rows[0]
        // customers can only view their own orders
        if (role !== "admin" && order.user_id !== user_id) {
            return res.status(403).json({ message: "Access denied." })
        }

        // get items belonging to the order
        const orderItems = await pool.query("SELECT * FROM order_items WHERE order_id = $1 ORDER BY id", [id])

        const itemIds = orderItems.rows.map(item => item.id)
        const sides = await pool.query("SELECT * FROM order_item_sides WHERE order_item_id = ANY($1::int[]) ORDER BY id", [itemIds])
        const extras = await pool.query("SELECT * FROM order_item_extras WHERE order_item_id = ANY($1::int[]) ORDER BY id", [itemIds])

        const items = orderItems.rows.map(item => ({
            ...item,
            sides: sides.rows.filter(side => side.order_item_id === item.id),
            extras: extras.rows.filter(extra => extra.order_item_id === item.id)
        }))

        return res.status(200).json({ order, items })

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve order details." })
    }
}

// get all customer orders for admin
export const getAllOrders = async (req: Request, res: Response) => {
    try {
        const result = await pool.query(`SELECT orders.*, users.first_name, users.last_name, users.email,   restaurants.name AS restaurant_name
             FROM orders JOIN users ON orders.user_id = users.id
             JOIN restaurants ON orders.restaurant_id = restaurants.id
             ORDER BY orders.created_at DESC`)

        return res.status(200).json(result.rows)

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve orders." })
    }
}

// update order status
export const updateOrderStatus = async (req: Request, res: Response) => {
    try {
        const id = toNumber(req.params.id)
        // check if the order id is valid
        if (!isValidId(id)) {
            return res.status(400).json({ message: "Invalid order ID." })
        }
        // check if the request body is provided
        if (!req.body) {
            return res.status(400).json({ message: "Request body is required." })
        }
        const { status } = req.body
        // validate order status
        const validStatuses = ["confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"]
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: "Invalid order status." })
        }
        // check if the order exists
        const result = await pool.query("SELECT * FROM orders WHERE id = $1", [id])
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Order not found." })
        }
        const order = result.rows[0]
        // completed and cancelled orders cannot be updated
        if (order.status === "delivered" || order.status === "cancelled") {
            return res.status(400).json({ message: "This order cannot be updated." })
        }
        // only unpaid pending orders can be cancelled
        if (status === "cancelled" && (order.payment_status === "paid" || order.status !== "pending")) {
            return res.status(400).json({ message: "This order cannot be cancelled." })
        }
        // prevent cancellation while a payment has been initialized
        if (status === "cancelled" && order.payment_reference) {
            return res.status(400).json({ message: "An initialized payment must be resolved before cancellation." })
        }
        // payment must be completed before processing the order
        if (status !== "cancelled" && order.payment_status !== "paid") {
            return res.status(400).json({ message: "Order payment has not been completed." })
        }
        // ensure the order follows the correct status
        if ((status === "confirmed" && order.status !== "pending") ||(status === "preparing" && order.status !== "confirmed") ||(status === "out_for_delivery" && order.status !== "preparing") ||(status === "delivered" && order.status !== "out_for_delivery")) {
            return res.status(400).json({ message: "Invalid order status change." })
        }
        // update the order status
        const updatedOrder = await pool.query(`UPDATE orders SET status = $1 WHERE id = $2 AND status = $3 AND payment_status = $4  AND ($1 <> 'cancelled' OR payment_reference IS NULL) RETURNING *`,
            [status, id, order.status, order.payment_status])
        // check if the order was changed by another request
        if (updatedOrder.rows.length === 0) {
            return res.status(409).json({ message: "Order has changed. Please try again." })
        }
        return res.status(200).json({ message: "Order status updated successfully.", order: updatedOrder.rows[0] })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not update order status." })
    }
}
