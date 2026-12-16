import api from "./api"
import { RegisterUser, LoginUser, UpdateUser, AuthResponse, User } from "@/types/user"

// register a new customer
export const registerUser = async (user: RegisterUser) => {
    const response = await api.post<AuthResponse>("/auth/register", user)
    return response.data
}

// login a user
export const loginUser = async (user: LoginUser) => {
    const response = await api.post<AuthResponse>("/auth/login", user)
    return response.data
}
// retrieve the currently logged in user
export const getCurrentLoggedUser = async () => {
    const response = await api.get<{ user: User }>("/auth/me")
    return response.data
}
// update the user profile
export const updateUserProfile = async (user: UpdateUser) => {
    const response = await api.put<{ message: string; user: User }>("/auth/profile", user)
    return response.data
}