import api from "@/services/api"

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