import api from "@/services/api"
import { getToken } from "@/utils/tokenStorage"

// initialize a test payment
export const initializePayment = async (orderId: number) => {
    const token = await getToken()
    const response = await api.post(`/payments/initialize/${orderId}`, {}, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// verify a test payment
export const verifyPayment = async (orderId: number) => {
    const token = await getToken()
    const response = await api.post(`/payments/verify/${orderId}`, {}, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}