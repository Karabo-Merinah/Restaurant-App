import api from "@/services/api"
import { getToken } from "@/utils/tokenStorage"
import { MenuOptionDetails } from "@/types/menuOption"

// get all extras
export const getExtras = async () => {
    const response = await api.get("/extras")
    return response.data
}

// create an extra
export const createExtra = async (data: MenuOptionDetails) => {
    const token = await getToken()
    const response = await api.post("/extras", data, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// update an extra
export const updateExtra = async (id: number, data: MenuOptionDetails) => {
    const token = await getToken()
    const response = await api.put(`/extras/${id}`, data, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// delete an extra
export const deleteExtra = async (id: number) => {
    const token = await getToken()
    const response = await api.delete(`/extras/${id}`, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// change extra availability
export const updateExtraAvailability = async (id: number, is_available: boolean) => {
    const token = await getToken()
    const response = await api.patch(`/extras/${id}/availability`, { is_available }, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}