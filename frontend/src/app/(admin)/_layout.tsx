import { Slot, Redirect } from "expo-router"
import { useSelector } from "react-redux"
import { RootState } from "@/store/store"

export default function AdminLayout() {

    const user = useSelector((state: RootState) => state.auth.user)

    // only logged in users can access admin pages
    if (!user) {
        return <Redirect href="/login" />
    }
    // only admins can access the dashboard
    if (user.role !== "admin") {
        return <Redirect href="/home" />
    }

    return <Slot />
}