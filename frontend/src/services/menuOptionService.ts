import api from "@/services/api"

// get sides for a menu item
export const getMenuItemSides = async (id: number) => {
    const response = await api.get(`/menu-item-options/${id}/sides`)
    return response.data
}

// get extras for a menu item
export const getMenuItemExtras = async (id: number) => {
    const response = await api.get(`/menu-item-options/${id}/extras`)
    return response.data
}