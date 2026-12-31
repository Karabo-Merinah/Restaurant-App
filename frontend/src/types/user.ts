export interface User {
    id: number
    first_name: string
    last_name: string
    email: string
    phone_number: string
    address: string | null
    latitude?: number | null
    longitude?: number | null
    role: "customer" | "admin"
    created_at: string
    has_password: boolean
}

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
    latitude?: number | null
    longitude?: number | null
}

export interface AuthResponse {
    message: string
    token: string
    user: User
}

export interface ChangePassword {
    current_password: string
    new_password: string
    confirm_password: string
}

export interface GoogleLoginUser {
    idToken: string
}

export interface GoogleRegisterUser extends GoogleLoginUser {
    first_name: string
    last_name: string
    phone_number: string
    address: string
    latitude?: number | null
    longitude?: number | null
}

export interface GoogleProfileResponse {
    requiresProfile: true
    first_name: string
    last_name: string
    email: string
}
