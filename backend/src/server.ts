import express from "express"
import cors from "cors"
import pool from "./config/db"
import authRoutes from "./routes/authRoutes"
import restaurantRoutes from "./routes/restaurantRoutes"
import categoryRoutes from "./routes/categoryRoutes"
import menuItemRoutes from "./routes/menuItemRoutes"
import sideRoutes from "./routes/sideRoutes"
import extraRoutes from "./routes/extraRoute"
import menuItemOptionRoutes from "./routes/menuItemOptionRoutes"
import paymentMethodRoutes from "./routes/paymentMethodRoute"
import orderRoutes from "./routes/orderRoutes"
import paymentRoutes from "./routes/paymentRoute"
import dashboardRoutes from "./routes/dashboardRoutes"
import { uploadErrorHandler } from "./middleware/uploadErrorMiddleware"
import addressRoutes from "./routes/addressRoutes"


const app = express()
const PORT = Number(process.env.PORT) || 5000

// middleware
app.use(cors())
app.use(express.json())

app.use("/api/auth", authRoutes)
app.use("/api/restaurant", restaurantRoutes)
app.use("/api/categories", categoryRoutes)
app.use("/api/menu-items", menuItemRoutes)
app.use("/api/sides", sideRoutes)
app.use("/api/extras",extraRoutes)
app.use("/api/menu-item-options", menuItemOptionRoutes)
app.use("/api/payment-methods", paymentMethodRoutes)
app.use("/api/orders", orderRoutes)
app.use("/api/payments", paymentRoutes)
app.use("/api/dashboard", dashboardRoutes)
app.use("/api/addresses", addressRoutes)

// handle image upload errors
app.use(uploadErrorHandler)
// test route
app.get("/", (req, res) => {
    res.json({message: "Terra & Thyme Restuarant  API is running"})
})

// test database connection
const connectDB = async () => {
    try {
        const client = await pool.connect()
        console.log("Database connected successfully")
        client.release()
    } catch (error) {
        console.error("Database connection failed", error)
    }
}
connectDB()

// start the server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})