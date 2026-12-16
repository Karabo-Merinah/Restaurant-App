import api from "@/services/api"
import { getToken } from "@/utils/tokenStorage"

// get restaurant details
export const getRestaurant = async () => {
    const response = await api.get("/restaurant")
    return response.data
}

// create restaurant details
export const createRestaurant = async (data: FormData) => {
    const token = await getToken()
    const response = await api.post("/restaurant", data, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// update restaurant details
export const updateRestaurant = async (id: number, data: FormData) => {
    const token = await getToken()
    const response = await api.put(`/restaurant/${id}`, data, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}