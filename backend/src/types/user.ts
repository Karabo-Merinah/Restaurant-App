// user details stored in the database
export interface User {
    id: number
    first_name: string
    last_name: string
    email: string
    password: string | null
    phone_number: string
    address: string | null
    latitude: number | null
    longitude: number | null
    role: "customer" | "admin"
    created_at: Date
}

// details required to register a user
export interface RegisterUser {
    first_name: string
    last_name: string
    email: string
    phone_number: string
    address: string
    latitude?: number | null
    longitude?: number | null
    password: string
    confirm_password: string
}
// details required to log in
export interface LoginUser {
    email: string
    password: string
}
// details required to update the user profile
export interface UpdateUser {
    first_name: string
    last_name: string
    email: string
    phone_number: string
    address: string
    latitude?: number | null
    longitude?: number | null
}
// details required to change the password
export interface ChangePassword {
    current_password: string
    new_password: string
    confirm_password: string
}
