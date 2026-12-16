import api from "@/services/api"
import { getToken } from "@/utils/tokenStorage"
import { MenuOptionDetails } from "@/types/menuOption"

// get all sides
export const getSides = async () => {
    const response = await api.get("/sides")
    return response.data
}

// create a side
export const createSide = async (data: MenuOptionDetails) => {
    const token = await getToken()
    const response = await api.post("/sides", data, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// update a side
export const updateSide = async (id: number, data: MenuOptionDetails) => {
    const token = await getToken()
    const response = await api.put(`/sides/${id}`, data, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// delete a side
export const deleteSide = async (id: number) => {
    const token = await getToken()
    const response = await api.delete(`/sides/${id}`, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// change side availability
export const updateSideAvailability = async (id: number, is_available: boolean) => {
    const token = await getToken()
    const response = await api.patch(`/sides/${id}/availability`, { is_available }, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}