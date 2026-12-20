export interface User {
    id: number
    first_name: string
    last_name: string
    email: string
    password: string
    phone_number: string
    address: string | null
    role: "customer" | "admin"
    created_at: Date
}

export interface RegisterUser {
    first_name: string
    last_name: string
    email: string
    phone_number: string
    address: string
    password: string
    confirm_password: string
}
export interface LoginUser {
    email: string
    password: string
}
export interface UpdateUser {
    first_name: string
    last_name: string
    email: string
    phone_number: string
    address: string
}
export interface ChangePassword {
    current_password: string
    new_password: string
    confirm_password: string
}