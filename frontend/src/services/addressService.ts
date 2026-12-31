import api from "@/services/api"

// search for matching addresses
export const searchAddresses = async (query: string) => {
    const response = await api.post("/addresses/search", { query })
    return response.data
}