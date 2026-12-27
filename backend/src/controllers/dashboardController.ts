import { Request, Response } from "express"
import pool from "../config/db"

// get dashboard summary statistics
export const getDashboardStats = async (req: Request, res: Response) => {
    try {
        // get total customers, orders, paid revenue and menu items
        const result = await pool.query(`SELECT (SELECT COUNT(*) FROM users WHERE role = 'customer') AS total_customers,
                (SELECT COUNT(*) FROM orders) AS total_orders,
                (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE payment_status = 'paid') AS total_revenue,
                (SELECT COUNT(*) FROM menu_items) AS total_menu_items
        `)

        const stats = result.rows[0]

        return res.status(200).json({
            total_customers: Number(stats.total_customers),
            total_orders: Number(stats.total_orders),
            total_revenue: Number(stats.total_revenue),
            total_menu_items: Number(stats.total_menu_items)
        })

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve dashboard statistics." })
    }
}

// get the number of orders for each status
export const getOrderStats = async (req: Request, res: Response) => {
    try {
        const result = await pool.query(`SELECT status, COUNT(*)::int AS total_orders FROM orders GROUP BY status ORDER BY status`)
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
             GROUP BY EXTRACT(MONTH FROM paid_at) ORDER BY month`)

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
             GROUP BY order_items.menu_item_id, order_items.item_name  ORDER BY total_ordered DESC LIMIT 5`)

        return res.status(200).json(result.rows)

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve popular menu items." })
    }
}
