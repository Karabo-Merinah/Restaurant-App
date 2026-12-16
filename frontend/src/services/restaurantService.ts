import api from "@/services/api"

// get restaurant details
export const getRestaurant = async () => {
    const response = await api.get("/restaurant")
    return response.data
}