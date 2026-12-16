import api from "@/services/api"
import { getToken } from "@/utils/tokenStorage"
import { PaymentMethodDetails } from "@/types/paymentMethod"

// get saved payment methods
export const getPaymentMethods = async () => {
    const token = await getToken()
    const response = await api.get("/payment-methods", { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// add a payment method
export const addPaymentMethod = async (data: PaymentMethodDetails) => {
    const token = await getToken()
    const response = await api.post("/payment-methods", data, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// update a payment method
export const updatePaymentMethod = async (id: number, data: PaymentMethodDetails) => {
    const token = await getToken()
    const response = await api.put(`/payment-methods/${id}`, data, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// delete a payment method
export const deletePaymentMethod = async (id: number) => {
    const token = await getToken()
    const response = await api.delete(`/payment-methods/${id}`, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// set default payment method
export const setDefaultPaymentMethod = async (id: number) => {
    const token = await getToken()
    const response = await api.patch(`/payment-methods/${id}/default`, {}, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}