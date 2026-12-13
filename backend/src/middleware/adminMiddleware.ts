import { Request, Response, NextFunction } from "express"

export const authorizeAdmin = (req: Request, res: Response, next: NextFunction) => {

    // check if the logged in user is an admin
    if (res.locals.role !== "admin") {
        return res.status(403).json({ message: "Access denied. Admins only." })
    }

    // allow the admin to continue
    next()
}