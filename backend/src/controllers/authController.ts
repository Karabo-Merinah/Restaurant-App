import { Request, Response } from "express"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import pool from "../config/db"
import { RegisterUser, UpdateUser,ChangePassword } from "../types/user"
import { DatabaseError } from "pg"

// create a token using the user id and role
const create_token = (userId: number, role: string) => {
    return jwt.sign({ userId: userId, role: role }, process.env.JWT_CODE as string, { expiresIn: "2h" })
}

export const registerUser = async (req: Request, res: Response) => {
    try {
        const { first_name, last_name, email, phone_number, address, password, confirm_password }: RegisterUser = req.body
        // check if all the required fields are filled in
        if (!first_name || !first_name.trim()) {
            return res.status(400).json({ message: "First name is required." })
        }
        if (!last_name || !last_name.trim()) {
            return res.status(400).json({ message: "Last name is required." })
        }

        if (!email) {
            return res.status(400).json({ message: "Email is required." })
        }
        if (!phone_number) {
            return res.status(400).json({ message: "Phone number is required." })
        }

        if (!password) {
            return res.status(400).json({ message: "Password is required." })
        }
        // validate customer address
        if (typeof address !== "string" || !address.trim()) {
            return res.status(400).json({ message: "Address is required." })
        }

        if (!confirm_password) {
            return res.status(400).json({ message: "Confirm password is required." })
        }

        // check if the email format is correct
        const email_stored = email.trim().toLowerCase()

        if (!email_stored.includes("@") || !email_stored.includes(".") || email_stored.includes(" ")) {
            return res.status(400).json({ message: "Please enter a valid email address." })
        }

        // Check if the phone number contains only numbers
        const validPhoneNumber = phone_number.split("").every(
            (number: string) => number >= "0" && number <= "9"
        )

        if (!validPhoneNumber || phone_number.length !== 10 || !phone_number.startsWith("0")) {
            return res.status(400).json({ message: "Please enter a valid 10-digit phone number." })
        }

        // check password length
        if (password.length < 8) {
            return res.status(400).json({ message: "Password must contain at least 8 characters." })
        }

        // Check password length
        if (password.length < 8) {
            return res.status(400).json({ message: "Password must contain at least 8 characters." })
        }
        // check if the password contains a lowercase letter
        const hasLowercase = password.split("").some(
            (letter: string) => letter >= "a" && letter <= "z"
        )

        if (!hasLowercase) {
            return res.status(400).json({ message: "Password must contain a lowercase letter." })
        }

        // check if the password contains an uppercase letter
        const hasUppercase = password.split("").some(
            (letter: string) => letter >= "A" && letter <= "Z"
        )

        if (!hasUppercase) {
            return res.status(400).json({ message: "Password must contain an uppercase letter." })
        }

        // check if the password contains a number
        const hasNumber = password.split("").some(
            (letter: string) => letter >= "0" && letter <= "9"
        )

        if (!hasNumber) {
            return res.status(400).json({ message: "Password must contain a number." })
        }

        //check if the password contains a special character
        const specialCharacters = "@#$%&*!?"

        const hasSpecialCharacter = password.split("").some(
            (letter: string) => specialCharacters.includes(letter)
        )

        if (!hasSpecialCharacter) {
            return res.status(400).json({ message: "Password must contain a special character." })
        }

        // check if both passwords match
        if (password !== confirm_password) {
            return res.status(400).json({ message: "Passwords do not match." })
        }

        // check if the email is already registered
        const existing_user = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [email_stored]
        )

        if (existing_user.rows.length > 0) {
            return res.status(409).json({ message: "An account with this email already exists." })
        }


        // hash the password before saving the user
        const hash_password = await bcrypt.hash(password, 10)

        // save the new user in the database
        const result = await pool.query(`INSERT INTO users (first_name, last_name, email, phone_number, address, password) VALUES ($1, $2, $3, $4, $5, $6)
RETURNING id, first_name, last_name, email, phone_number, address, role, created_at`,
           [first_name, last_name, email, phone_number, address.trim(), hash_password]
        )


        // get the registered user and create their token
        const new_user = result.rows[0]
        const token = create_token(new_user.id, new_user.role)

        return res.status(201).json({ message: "Registration successful.", user: new_user, token: token })
    }
    catch (error) {
        console.log(error)
        // check for duplicate email addresses
        if (error instanceof DatabaseError && error.code === "23505") {
            return res.status(409).json({ message: "An account with this email already exists." })
        }
        return res.status(500).json({ message: "Could not register user." })
    }
}
export const loginUser = async (req: Request, res: Response) => {
    try {
        const email = req.body.email
        const password = req.body.password

        // check if all the required fields are filled in
        if (!email) {
            return res.status(400).json({ message: "Email is required." })
        }

        if (!password) {
            return res.status(400).json({ message: "Password is required." })
        }

        // check if the user exists in the database
        const login_results = await pool.query(
            "SELECT id, first_name, last_name, email, phone_number, role, password FROM users WHERE email = $1",
            [email.trim().toLowerCase()]
        )

        if (login_results.rows.length === 0) {
            return res.status(401).json({ message: "Invalid email or password." })
        }

        const user = login_results.rows[0]

        // check if the password matches the stored password
        const password_matches = await bcrypt.compare(password, user.password)

        if (!password_matches) {
            return res.status(401).json({ message: "Invalid email or password." })
        }
        // create a token for the logged in user
        const token = create_token(user.id, user.role)

        // return the user details without the password
        return res.status(200).json({
            message: "Login successful.",
            user: { id: user.id, first_name: user.first_name, last_name: user.last_name, email: user.email, phone_number: user.phone_number, role: user.role }, token: token
        })
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not login." })
    }
}
export const getCurrentLoggedUser = async (req: Request, res: Response) => {
    try {
        // get the logged in user's id from the middleware
        const userId = res.locals.userId

        // get the user's details from the database
        const result = await pool.query(`SELECT id, first_name, last_name, email, phone_number, address, role, created_at FROM users WHERE id = $1`, [userId])

        // check if the user exists
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "User not found." })
        }

        return res.status(200).json({ user: result.rows[0] })
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve user details." })
    }
}
export const updateUserProfile = async (req: Request, res: Response) => {
    try {
        const userId = res.locals.userId
        const { first_name, last_name, email, phone_number, address }: UpdateUser = req.body

        // check if the required fields are filled in
        if (!first_name || !first_name.trim()) {
            return res.status(400).json({ message: "First name is required." })
        }
        if (!last_name || !last_name.trim()) {
            return res.status(400).json({ message: "Last name is required." })
        }

        if (!email) {
            return res.status(400).json({ message: "Email is required." })
        }

        if (!phone_number) {
            return res.status(400).json({ message: "Phone number is required." })
        }

        const email_stored = email.trim().toLowerCase()

        // validate the email address
        if (!email_stored.includes("@") || !email_stored.includes(".") || email_stored.includes(" ")) {
            return res.status(400).json({ message: "Invalid email address." })
        }

        // validate the phone number
        const validPhoneNumber = phone_number.split("").every(
            (number: string) => number >= "0" && number <= "9"
        )

        if (!validPhoneNumber || phone_number.length !== 10 || !phone_number.startsWith("0")) {
            return res.status(400).json({ message: "Invalid phone number." })
        }

        // check if the email belongs to another user
        const existing_user = await pool.query(
            "SELECT id FROM users WHERE email = $1 AND id != $2",
            [email_stored, userId]
        )

        if (existing_user.rows.length > 0) {
            return res.status(409).json({ message: "Email is already in use." })
        }

        // update the user's profile
        const result = await pool.query(`UPDATE users SET first_name = $1, last_name = $2, email = $3,phone_number = $4, address = $5 WHERE id = $6
             RETURNING id, first_name, last_name, email,  phone_number, address, role, created_at`,
            [first_name.trim(), last_name.trim(), email_stored, phone_number, address || null, userId]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "User not found." })
        }

        return res.status(200).json({
            message: "Profile updated successfully.", user: result.rows[0]
        })
    }
    catch (error) {
        console.log(error)
        // check for duplicate email addresses
        if (error instanceof DatabaseError && error.code === "23505") {
            return res.status(409).json({ message: "An account with this email already exists." })
        }
        return res.status(500).json({ message: "Could not update profile." })
    }
}

// change the logged in user's password
export const changePassword = async (req: Request, res: Response) => {
    try {
        const userId = res.locals.userId
        const { current_password, new_password, confirm_password }: ChangePassword = req.body

        // check if all fields are filled in
        if (typeof current_password !== "string" || typeof new_password !== "string" || typeof confirm_password !== "string" || !current_password || !new_password || !confirm_password) {
            return res.status(400).json({ message: "Please complete all fields." })
        }

        // check if the passwords match
        if (new_password !== confirm_password) {
            return res.status(400).json({ message: "Passwords do not match." })
        }

        // check password length
        if (new_password.length < 8) {
            return res.status(400).json({ message: "Password must contain at least 8 characters." })
        }

        if (Buffer.byteLength(new_password, "utf8") > 72) {
            return res.status(400).json({ message: "Password is too long." })
        }

        // check lowercase letter
        const hasLowercase = new_password.split("").some(
            letter => letter >= "a" && letter <= "z"
        )

        if (!hasLowercase) {
            return res.status(400).json({ message: "Password must contain a lowercase letter." })
        }

        // check uppercase letter
        const hasUppercase = new_password.split("").some(
            letter => letter >= "A" && letter <= "Z"
        )

        if (!hasUppercase) {
            return res.status(400).json({ message: "Password must contain an uppercase letter." })
        }

        // check number
        const hasNumber = new_password.split("").some(
            letter => letter >= "0" && letter <= "9"
        )

        if (!hasNumber) {
            return res.status(400).json({ message: "Password must contain a number." })
        }

        // check special character
        const specialCharacters = "@#$%&*!?"
        const hasSpecialCharacter = new_password.split("").some(
            letter => specialCharacters.includes(letter)
        )

        if (!hasSpecialCharacter) {
            return res.status(400).json({ message: "Password must contain a special character." })
        }

        // get the user's current password
        const result = await pool.query(
            "SELECT password FROM users WHERE id = $1",
            [userId]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "User not found." })
        }

        const user = result.rows[0]

        if (!user.password) {
            return res.status(400).json({ message: "Password change is unavailable for this account." })
        }

        // check if the current password is correct
        const passwordMatches = await bcrypt.compare(current_password, user.password)

        if (!passwordMatches) {
            return res.status(400).json({ message: "Current password is incorrect." })
        }

        // check if the new password is different
        const samePassword = await bcrypt.compare(new_password, user.password)

        if (samePassword) {
            return res.status(400).json({ message: "New password cannot be the same as the current password." })
        }

        // hash the new password
        const hashedPassword = await bcrypt.hash(new_password, 10)

        // update the password
        await pool.query("UPDATE users SET password = $1 WHERE id = $2",[hashedPassword, userId]
        )

        return res.status(200).json({ message: "Password changed successfully." })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not change password." })
    }
}