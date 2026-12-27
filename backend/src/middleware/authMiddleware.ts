import { Request, Response, NextFunction } from "express"
import jwt from "jsonwebtoken"

export const authenticateUser = (req: Request, res: Response, next: NextFunction) => {
    // get the authorization header from the request
    const authorization = req.headers.authorization

    // check if the user has provided a token
    if (!authorization || !authorization.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Please log in first." })
    }

    try {
        // verify the token
        const token = authorization.slice(7).trim()
        const decoded = jwt.verify(token, process.env.JWT_CODE as string, { algorithms: ["HS256"] })

        // validate the decoded user details
        if (typeof decoded === "string" || typeof decoded.userId !== "number" || !Number.isInteger(decoded.userId) || decoded.userId <= 0 || (decoded.role !== "customer" && decoded.role !== "admin")) {
            return res.status(401).json({ message: "Invalid or expired token. Please log in again." })
        }

        // save the user id and role so we can use them in the controllers
        res.locals.userId = decoded.userId
        res.locals.role = decoded.role

        // allow the request to continue
        next()
    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired token. Please log in again." })
    }
}
