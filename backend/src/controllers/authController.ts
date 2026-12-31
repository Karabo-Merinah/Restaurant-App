import { Request, Response } from "express"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import pool from "../config/db"
import { RegisterUser, LoginUser, UpdateUser, ChangePassword } from "../types/user"
import { DatabaseError } from "pg"
import { OAuth2Client } from "google-auth-library"
import { hasText, isValidPhone, isValidCoordinates } from "../utils/validation"

const googleClient = new OAuth2Client()

// only return these user fields to the frontend
const userFields = "id, first_name, last_name, email, phone_number, address, latitude, longitude, role, created_at, password IS NOT NULL AS has_password"

// create a token using the user id and role
const createToken = (userId: number, role: string) => {
    return jwt.sign({ userId, role }, process.env.JWT_CODE as string, { expiresIn: "2h" })
}

// check if the email format is correct
const isValidEmail = (email: string) => {
    const parts = email.split("@")
    return parts.length === 2 && parts[0] !== "" && parts[1].includes(".") && !parts[1].startsWith(".") && !parts[1].endsWith(".") && !/\s/.test(email)
}

// apply the same password requirements during registration and password changes
const validatePassword = (password: string): string => {
    // check password length
    if (password.length < 8) {
        return "Password must contain at least 8 characters."
    }

    // check if the password exceeds the allowed byte length
    if (Buffer.byteLength(password, "utf8") > 72) {
        return "Password must not exceed 72 bytes."
    }

    // check if the password contains a lowercase letter
    if (!password.split("").some(letter => letter >= "a" && letter <= "z")) {
        return "Password must contain a lowercase letter."
    }

    // check if the password contains an uppercase letter
    if (!password.split("").some(letter => letter >= "A" && letter <= "Z")) {
        return "Password must contain an uppercase letter."
    }

    // check if the password contains a number
    if (!password.split("").some(letter => letter >= "0" && letter <= "9")) {
        return "Password must contain a number."
    }

    // check if the password contains a special character
    const specialCharacters = "@#$%&*!?"

    if (!password.split("").some(letter => specialCharacters.includes(letter))) {
        return "Password must contain a special character."
    }

    return ""
}

export const registerUser = async (req: Request, res: Response) => {
    try {
        const { first_name, last_name, email, phone_number, address, latitude, longitude, password, confirm_password }: RegisterUser = req.body || {}

        // check if the required fields are filled in
        if (!hasText(first_name)) {
            return res.status(400).json({ message: "First name is required." })
        }

        if (!hasText(last_name)) {
            return res.status(400).json({ message: "Last name is required." })
        }

        if (!hasText(email)) {
            return res.status(400).json({ message: "Email is required." })
        }

        if (!hasText(phone_number)) {
            return res.status(400).json({ message: "Phone number is required." })
        }

        if (!hasText(address)) {
            return res.status(400).json({ message: "Address is required." })
        }

        if (typeof password !== "string" || !password) {
            return res.status(400).json({ message: "Password is required." })
        }

        if (typeof confirm_password !== "string" || !confirm_password) {
            return res.status(400).json({ message: "Confirm password is required." })
        }

        // convert the email address to lowercase
        const storedEmail = email.trim().toLowerCase()

        // validate the email address
        if (!isValidEmail(storedEmail)) {
            return res.status(400).json({ message: "Please enter a valid email address." })
        }

        // validate the phone number
        if (!isValidPhone(phone_number)) {
            return res.status(400).json({ message: "Please enter a valid 10-digit phone number." })
        }

        // validate the selected address coordinates
        if (!isValidCoordinates(latitude, longitude)) {
            return res.status(400).json({ message: "Invalid address coordinates." })
        }

        // check if the password meets the requirements
        const passwordError = validatePassword(password)

        if (passwordError) {
            return res.status(400).json({ message: passwordError })
        }

        // check if both passwords match
        if (password !== confirm_password) {
            return res.status(400).json({ message: "Passwords do not match." })
        }

        // check if the email is already registered
        const existingUser = await pool.query("SELECT id FROM users WHERE LOWER(email) = $1", [storedEmail])

        if (existingUser.rows.length > 0) {
            return res.status(409).json({ message: "An account with this email already exists." })
        }

        // hash the password before saving the user
        const hashedPassword = await bcrypt.hash(password, 10)

        // save the new user in the database
        const result = await pool.query(
            `INSERT INTO users (first_name, last_name, email, phone_number, address, latitude, longitude, password)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING ${userFields}`,
            [first_name.trim(), last_name.trim(), storedEmail, phone_number, address.trim(), latitude ?? null, longitude ?? null, hashedPassword])

        const user = result.rows[0]
        // create a token for the logged in user
        const token = createToken(user.id, user.role)

        return res.status(201).json({ message: "Registration successful.", user, token })
    } catch (error) {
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
        const { email, password }: LoginUser = req.body || {}

        // check if the email is provided
        if (!hasText(email)) {
            return res.status(400).json({ message: "Email is required." })
        }

        if (typeof password !== "string" || !password) {
            return res.status(400).json({ message: "Password is required." })
        }

        // get the user from the database
        const result = await pool.query(
            `SELECT ${userFields}, password FROM users WHERE LOWER(email) = $1`,
            [email.trim().toLowerCase()])

        if (result.rows.length === 0 || !result.rows[0].password) {
            return res.status(401).json({ message: "Invalid email or password." })
        }

        // get the user details without the password
        const { password: storedPassword, ...user } = result.rows[0]
        // check if the password matches the stored password
        const passwordMatches = await bcrypt.compare(password, storedPassword)

        if (!passwordMatches) {
            return res.status(401).json({ message: "Invalid email or password." })
        }

        // create a token for the logged in user
        const token = createToken(user.id, user.role)

        return res.status(200).json({ message: "Login successful.", user, token })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not login." })
    }
}

export const getCurrentLoggedUser = async (req: Request, res: Response) => {
    try {
        // get the logged in user's id from the middleware
        const userId = res.locals.userId
        // get the user's details from the database
        const result = await pool.query(`SELECT ${userFields} FROM users WHERE id = $1`, [userId])

        // check if the user exists
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "User not found." })
        }

        return res.status(200).json({ user: result.rows[0] })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not retrieve user details." })
    }
}

export const updateUserProfile = async (req: Request, res: Response) => {
    try {
        // get the logged in user's id from the middleware
        const userId = res.locals.userId
        const { first_name, last_name, email, phone_number, address, latitude, longitude }: UpdateUser = req.body || {}

        // check if the required fields are filled in
        if (!hasText(first_name)) {
            return res.status(400).json({ message: "First name is required." })
        }

        if (!hasText(last_name)) {
            return res.status(400).json({ message: "Last name is required." })
        }

        if (!hasText(email)) {
            return res.status(400).json({ message: "Email is required." })
        }

        if (!hasText(phone_number)) {
            return res.status(400).json({ message: "Phone number is required." })
        }

        // validate the customer address
        if (address !== undefined && address !== null && typeof address !== "string") {
            return res.status(400).json({ message: "Invalid address." })
        }

        // convert the email address to lowercase
        const storedEmail = email.trim().toLowerCase()

        // validate the email address
        if (!isValidEmail(storedEmail)) {
            return res.status(400).json({ message: "Invalid email address." })
        }

        // validate the phone number
        if (!isValidPhone(phone_number)) {
            return res.status(400).json({ message: "Invalid phone number." })
        }

        // validate the selected address coordinates
        if (!isValidCoordinates(latitude, longitude)) {
            return res.status(400).json({ message: "Invalid address coordinates." })
        }

        // check if an address is provided when using coordinates
        const savedAddress = address?.trim() || null

        if (!savedAddress && (latitude != null || longitude != null)) {
            return res.status(400).json({ message: "Address is required when saving a location." })
        }

        // check if the customer has selected or cleared their location
        const coordinatesProvided = latitude !== undefined || longitude !== undefined

        // check if the email belongs to another user
        const existingUser = await pool.query("SELECT id FROM users WHERE LOWER(email) = $1 AND id != $2", [storedEmail, userId])

        if (existingUser.rows.length > 0) {
            return res.status(409).json({ message: "Email is already in use." })
        }

        // update the user's profile
        const result = await pool.query(
            `UPDATE users SET first_name = $1, last_name = $2, email = $3, phone_number = $4, address = $5,
            latitude = CASE WHEN $6::boolean THEN $7::double precision WHEN $5::text IS NOT NULL AND address IS NOT DISTINCT FROM $5::text THEN latitude ELSE NULL END,
            longitude = CASE WHEN $6::boolean THEN $8::double precision WHEN $5::text IS NOT NULL AND address IS NOT DISTINCT FROM $5::text THEN longitude ELSE NULL END
            WHERE id = $9 RETURNING ${userFields}`,
            [first_name.trim(), last_name.trim(), storedEmail, phone_number, savedAddress, coordinatesProvided, latitude ?? null, longitude ?? null, userId])

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "User not found." })
        }

        return res.status(200).json({ message: "Profile updated successfully.", user: result.rows[0] })
    } catch (error) {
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
        // get the logged in user's id from the middleware
        const userId = res.locals.userId
        const { current_password, new_password, confirm_password }: ChangePassword = req.body || {}

        // check if all fields are filled in
        if (typeof current_password !== "string" || typeof new_password !== "string" || typeof confirm_password !== "string" || !current_password || !new_password || !confirm_password) {
            return res.status(400).json({ message: "Please complete all fields." })
        }

        // check if the passwords match
        if (new_password !== confirm_password) {
            return res.status(400).json({ message: "Passwords do not match." })
        }

        // check if the password meets the requirements
        const passwordError = validatePassword(new_password)

        if (passwordError) {
            return res.status(400).json({ message: passwordError })
        }

        // get the user's current password
        const result = await pool.query("SELECT password FROM users WHERE id = $1", [userId])

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "User not found." })
        }

        const user = result.rows[0]

        // google users without a password cannot change their password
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
        const updated = await pool.query("UPDATE users SET password = $1 WHERE id = $2 AND password = $3", [hashedPassword, userId, user.password])

        if (updated.rowCount === 0) {
            return res.status(409).json({ message: "Your password has changed. Please try again." })
        }

        return res.status(200).json({ message: "Password changed successfully." })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Could not change password." })
    }
}

// authenticate the user with google
export const googleAuth = async (req: Request, res: Response) => {
    try {
        const { idToken, first_name, last_name, phone_number, address, latitude, longitude } = req.body || {}

        // check if the google token is provided
        if (typeof idToken !== "string" || !idToken) {
            return res.status(400).json({ message: "Google credential is required." })
        }

        // get the configured google client id
        const clientId = process.env.GOOGLE_CLIENT_ID

        if (!clientId) {
            return res.status(500).json({ message: "Google authentication is not configured." })
        }

        // verify the google token
        const ticket = await googleClient.verifyIdToken({ idToken, audience: clientId }).catch(() => null)
        const googleUser = ticket?.getPayload()

        // check if the google account information is valid
        if (!googleUser || !googleUser.sub || !googleUser.email || !googleUser.email_verified) {
            return res.status(401).json({ message: "Invalid Google account." })
        }

        const email = googleUser.email.trim().toLowerCase()
        const googleSub = googleUser.sub

        // check if the google account already exists
        const existingUser = await pool.query(`SELECT ${userFields} FROM users WHERE google_sub = $1`, [googleSub])

        if (existingUser.rows.length > 0) {
            const user = existingUser.rows[0]

            if (user.role !== "customer") {
                return res.status(403).json({ message: "Access denied." })
            }

            // create a token for the logged in user
            const token = createToken(user.id, user.role)

            return res.status(200).json({ message: "Login successful.", user, token })
        }

        // check if the email belongs to an existing account
        const existingEmail = await pool.query("SELECT id FROM users WHERE LOWER(email) = $1", [email])

        if (existingEmail.rows.length > 0) {
            return res.status(409).json({ message: "An account with this email already exists. Please sign in using your password." })
        }

        // request additional details from a new google user
        if (first_name === undefined && last_name === undefined && phone_number === undefined && address === undefined) {
            return res.status(200).json({
                requiresProfile: true,
                first_name: googleUser.given_name || "",
                last_name: googleUser.family_name || "",
                email
            })
        }

        // check if all the required fields are filled in
        if (!hasText(first_name) || !hasText(last_name) || !hasText(phone_number) || !hasText(address)) {
            return res.status(400).json({ message: "Please complete all fields." })
        }

        // validate the phone number
        if (!isValidPhone(phone_number)) {
            return res.status(400).json({ message: "Please enter a valid 10-digit phone number." })
        }

        // validate the selected address coordinates
        if (!isValidCoordinates(latitude, longitude)) {
            return res.status(400).json({ message: "Invalid address coordinates." })
        }

        // register the new google user
        const result = await pool.query(
            `INSERT INTO users (first_name, last_name, email, phone_number, address, latitude, longitude, google_sub, role)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'customer') RETURNING ${userFields}`,
            [first_name.trim(), last_name.trim(), email, phone_number, address.trim(), latitude ?? null, longitude ?? null, googleSub])

        const user = result.rows[0]
        // create a token for the logged in user
        const token = createToken(user.id, user.role)

        return res.status(201).json({ message: "Registration successful.", user, token })
    } catch (error) {
        console.log(error)

        // check for duplicate email addresses
        if (error instanceof DatabaseError && error.code === "23505") {
            return res.status(409).json({ message: "An account with this email already exists." })
        }

        return res.status(500).json({ message: "Could not complete Google authentication." })
    }
}
