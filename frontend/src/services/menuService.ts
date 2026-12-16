import api from "@/services/api"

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