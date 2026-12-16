import * as SecureStore from "expo-secure-store"
import { Platform } from "react-native"

// save authentication token
export const saveToken = async (token: string) => {
    if (Platform.OS === "web") {
        sessionStorage.setItem("token", token)
    } else {
        await SecureStore.setItemAsync("token", token)
    }
}
// retrieve authentication token
export const getToken = async () => {
    if (Platform.OS === "web") {
        return sessionStorage.getItem("token")
    }

    return await SecureStore.getItemAsync("token")
}
// remove authentication token
export const removeToken = async () => {
    if (Platform.OS === "web") {
        sessionStorage.removeItem("token")
    } else {
        await SecureStore.deleteItemAsync("token")
    }
}