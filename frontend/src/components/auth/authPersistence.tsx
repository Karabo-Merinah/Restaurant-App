import { useState, useEffect, ReactNode } from "react"
import { useDispatch } from "react-redux"
import { setUser } from "@/features/auth/authSlice"
import { getToken, removeToken } from "@/utils/tokenStorage"
import { getCurrentLoggedUser } from "@/services/authService"
import axios from "axios"

interface AuthPersistenceProps {
    children: ReactNode
}

export const AuthPersistence = ({ children }: AuthPersistenceProps) => {

    const dispatch = useDispatch()
    const [loaded, setLoaded] = useState(false)
    // restore the logged in user when the app starts
    useEffect(() => {
        const loadUser = async () => {
            try {
                const token = await getToken()
                if (token) {
                    const response = await getCurrentLoggedUser()
                    dispatch(setUser(response.user))
                }

            } catch (error) {
                // remove expired or invalid tokens
                if (axios.isAxiosError(error) && error.response?.status === 401) {
                    await removeToken()
                }
                console.log("Failed to restore session", error)
            } finally {
                setLoaded(true)
            }
        }
        loadUser()
    }, [dispatch])

    if (!loaded) return null

    return <>{children}</>
}