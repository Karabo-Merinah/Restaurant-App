import { Request, Response, NextFunction } from "express"
import jwt from "jsonwebtoken"

export const authenticateUser = (req: Request, res: Response, next: NextFunction) => {
    try {
        // get the authorization header from the request
        const authorization = req.headers.authorization
        // check if the user has provided a token
        if (!authorization || !authorization.startsWith("Bearer ")) {
            return res.status(401).json({ message: "Please log in first." })
        }

        // get the token from the authorization header
        const token = authorization.split(" ")[1]

        //  verify the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as {userId: number,role: string}

        // save the user id and role so we can use them in the controllers
        res.locals.userId = decoded.userId
        res.locals.role = decoded.role

        // allow the request to continue
        next()
    }
    catch (error) {
        return res.status(401).json({ message: "Invalid or expired token. Please log in again." })
    }
}