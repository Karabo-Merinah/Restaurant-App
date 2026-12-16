import api from "@/services/api"
import { getToken } from "@/utils/tokenStorage"

// get all categories
export const getCategories = async () => {
    const response = await api.get("/categories")
    return response.data
}

// get category by id
export const getCategoryById = async (id: number) => {
    const response = await api.get(`/categories/${id}`)
    return response.data
}

export const createCategory = async (data: FormData) => {
    const token = await getToken()
    const response = await api.post("/categories", data, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// update a category
export const updateCategory = async (id: number, data: FormData) => {
    const token = await getToken()
    const response = await api.put(`/categories/${id}`, data, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}

// delete a category
export const deleteCategory = async (id: number) => {
    const token = await getToken()
    const response = await api.delete(`/categories/${id}`, { headers: { Authorization: `Bearer ${token}` } })
    return response.data
}