import api from "@/services/api"
import { getToken } from "@/utils/tokenStorage"

// get dashboard statistics
export const getDashboardStats = async () => {
    const token = await getToken()
    const response = await api.get("/dashboard/stats", { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// get orders grouped by status
export const getDashboardOrders = async () => {
    const token = await getToken()
    const response = await api.get("/dashboard/orders", { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// get monthly revenue
export const getDashboardRevenue = async () => {
    const token = await getToken()
    const response = await api.get("/dashboard/revenue", { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// get popular menu items
export const getPopularItems = async () => {
    const token = await getToken()
    const response = await api.get("/dashboard/popular-items", { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}