import api from "@/services/api"
import { RegisterUser, LoginUser, UpdateUser } from "@/types/user"
import { getToken } from "@/utils/tokenStorage"

// register user
export const registerUser = async (data: RegisterUser) => {
    const response = await api.post("/auth/register", data)
    return response.data
}

// login user
export const loginUser = async (data: LoginUser) => {
    const response = await api.post("/auth/login", data)
    return response.data
}

// get current logged in user
export const getCurrentLoggedUser = async () => {
    const token = await getToken()
    const response = await api.get("/auth/me", { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// update user profile
export const updateUserProfile = async (data: UpdateUser) => {
    const token = await getToken()
    const response = await api.put("/auth/profile", data, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}