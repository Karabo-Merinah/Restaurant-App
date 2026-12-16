import api from "@/services/api"
import { getToken } from "@/utils/tokenStorage"

// get all menu items
export const getMenuItems = async () => {
    const response = await api.get("/menu-items")
    return response.data
}

// get menu item by id
export const getMenuItemById = async (id: number) => {
    const response = await api.get(`/menu-items/${id}`)
    return response.data
}

// get menu items by category
export const getMenuItemsByCategory = async (categoryId: number) => {
    const response = await api.get(`/menu-items/category/${categoryId}`)
    return response.data
}

// search menu items
export const searchMenuItems = async (query: string) => {
    const response = await api.get("/menu-items/search", { params: { query } })
    return response.data
}

// create a menu item
export const createMenuItem = async (data: FormData) => {
    const token = await getToken()
    const response = await api.post("/menu-items", data, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// update a menu item
export const updateMenuItem = async (id: number, data: FormData) => {
    const token = await getToken()
    const response = await api.put(`/menu-items/${id}`, data, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// delete a menu item
export const deleteMenuItem = async (id: number) => {
    const token = await getToken()
    const response = await api.delete(`/menu-items/${id}`, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// change menu item availability
export const updateMenuItemAvailability = async (id: number, is_available: boolean) => {
    const token = await getToken()
    const response = await api.patch(`/menu-items/${id}/availability`, { is_available }, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}


// get all assigned sides and extras
export const getAdminMenuItemOptions = async (id: number) => {
    const token = await getToken()
    const response = await api.get(`/menu-item-options/${id}/admin`, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// assign a side to a menu item
export const assignSideToMenuItem = async (id: number, side_id: number) => {
    const token = await getToken()
    const response = await api.post(`/menu-item-options/${id}/sides`, { side_id }, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// remove a side from a menu item
export const removeSideFromMenuItem = async (id: number, sideId: number) => {
    const token = await getToken()
    const response = await api.delete(`/menu-item-options/${id}/sides/${sideId}`, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// assign an extra to a menu item
export const assignExtraToMenuItem = async (id: number, extra_id: number) => {
    const token = await getToken()
    const response = await api.post(`/menu-item-options/${id}/extras`, { extra_id }, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// remove an extra from a menu item
export const removeExtraFromMenuItem = async (id: number, extraId: number) => {
    const token = await getToken()
    const response = await api.delete(`/menu-item-options/${id}/extras/${extraId}`, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}