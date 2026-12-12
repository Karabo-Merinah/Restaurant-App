import express from "express"
import cors from "cors"
import pool from "./config/db"

const app = express()
const PORT = Number(process.env.PORT) || 5000

// middleware
app.use(cors())
app.use(express.json())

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