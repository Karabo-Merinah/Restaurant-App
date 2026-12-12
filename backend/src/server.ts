import express from "express"
import cors from "cors"
import dotenv from "dotenv"

dotenv.config()

const app = express()
const PORT = Number(process.env.PORT) || 5000

// middleware
app.use(cors())
app.use(express.json())

// testing route
app.get("/", (req, res) => {
    res.json({message: "Terra & Thyme Restaurant API is running" })
})

// start the server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})