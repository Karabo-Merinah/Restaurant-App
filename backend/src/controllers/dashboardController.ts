import { Request, Response } from "express"
import pool from "../config/db"

// get dashboard summary statistics
export const getDashboardStats = async (req: Request, res: Response) => {
    try {
        // get total customers
        const customers = await pool.query("SELECT COUNT(*) AS total FROM users WHERE role = 'customer'")

        // get total orders
        const orders = await pool.query("SELECT COUNT(*) AS total FROM orders")

        // get total revenue from paid orders
        const revenue = await pool.query("SELECT COALESCE(SUM(total_amount), 0) AS total FROM orders WHERE payment_status = 'paid'")

        // get total menu items
        const menuItems = await pool.query("SELECT COUNT(*) AS total FROM menu_items")

        return res.status(200).json({
            total_customers: Number(customers.rows[0].total),
            total_orders: Number(orders.rows[0].total),
            total_revenue: Number(revenue.rows[0].total),
            total_menu_items: Number(menuItems.rows[0].total)
        })

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve dashboard statistics." })
    }
}

// get the number of orders for each status
export const getOrderStats = async (req: Request, res: Response) => {
    try {
        const result = await pool.query(`SELECT status, COUNT(*)::int AS total_orders FROM orders GROUP BY status ORDER BY status`
        )
        return res.status(200).json(result.rows)

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve order statistics." })
    }
}

// get monthly revenue for the current year
export const getMonthlyRevenue = async (req: Request, res: Response) => {
    try {
        const result = await pool.query(`SELECT EXTRACT(MONTH FROM paid_at)::int AS month,SUM(total_amount) AS revenue FROM orders
             WHERE payment_status = 'paid' AND EXTRACT(YEAR FROM paid_at) = EXTRACT(YEAR FROM CURRENT_DATE)
             GROUP BY EXTRACT(MONTH FROM paid_at) ORDER BY month`
        )

        return res.status(200).json(result.rows.map(row => ({ month: row.month, revenue: Number(row.revenue) })))

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve monthly revenue." })
    }
}

// get the five most ordered menu items
export const getPopularMenuItems = async (req: Request, res: Response) => {
    try {
        const result = await pool.query(`SELECT order_items.menu_item_id, order_items.item_name,SUM(order_items.quantity)::int AS total_ordered
             FROM order_items JOIN orders ON order_items.order_id = orders.id WHERE orders.payment_status = 'paid'
             GROUP BY order_items.menu_item_id, order_items.item_name  ORDER BY total_ordered DESC LIMIT 5`
        )

        return res.status(200).json(result.rows)

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve popular menu items." })
    }
}