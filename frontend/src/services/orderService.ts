import api from "@/services/api"
import { getToken } from "@/utils/tokenStorage"
import { CheckoutDetails, PlaceOrderDetails } from "@/types/order"

// get customer checkout details
export const getCheckoutDetails = async () => {
    const token = await getToken()
    const response = await api.get("/orders/checkout", { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// calculate order total
export const calculateOrderTotal = async (data: CheckoutDetails) => {
    const token = await getToken()
    const response = await api.post("/orders/calculate-total", data, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// place an order
export const placeOrder = async (data: PlaceOrderDetails) => {
    const token = await getToken()
    const response = await api.post("/orders", data, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// get customer orders
export const getUserOrders = async () => {
    const token = await getToken()
    const response = await api.get("/orders", { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// get order by id
export const getOrderById = async (id: number) => {
    const token = await getToken()
    const response = await api.get(`/orders/${id}`, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}
// get all customer orders
export const getAllOrders = async () => {
    const token = await getToken()
    const response = await api.get("/orders/admin", { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// update the order status
export const updateOrderStatus = async (id: number, status: string) => {
    const token = await getToken()
    const response = await api.patch(`/orders/${id}/status`, { status }, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}