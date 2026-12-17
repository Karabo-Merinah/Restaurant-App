import { ReactNode } from "react"
import { Redirect } from "expo-router"
import { useSelector } from "react-redux"
import { RootState } from "@/store/store"

interface RequireAuthProps {
    children: ReactNode
}

export const RequireAuth = ({ children }: RequireAuthProps) => {

    const user = useSelector((state: RootState) => state.auth.user)
    // redirect guests to login
    if (!user) {
        return <Redirect href="/login" />
    }
    // prevent admins from accessing customer-only pages
    if (user.role === "admin") {
        return <Redirect href="/dashboard" />
    }
    return <>{children}</>
}