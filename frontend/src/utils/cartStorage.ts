import AsyncStorage from "@react-native-async-storage/async-storage"
import { CartItem } from "@/types/cart"

// save cart items
export const saveCartItems = async (items: CartItem[]) => {
    await AsyncStorage.setItem("cartItems", JSON.stringify(items))
}

// get saved cart items
export const getSavedCartItems = async () => {
    const items = await AsyncStorage.getItem("cartItems")
    return items ? JSON.parse(items) : []
}