import axios from "axios"

// retrieve the error message from the backend
export const getErrorMessage = (error: unknown) => {
    if (axios.isAxiosError(error)) {
        return error.response?.data?.message || error.message
    }

    return "Something went wrong. Please try again."
}