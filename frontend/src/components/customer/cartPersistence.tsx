import { useState, useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { RootState } from "@/store/store"
import { setCartItems } from "@/features/cartSlice"
import { getSavedCartItems, saveCartItems } from "@/utils/cartStorage"

export const CartPersistence = () => {

    const dispatch = useDispatch()
    const items = useSelector((state: RootState) => state.cart.items)
    const [loaded, setLoaded] = useState(false)

    // load saved cart items when the app starts
    useEffect(() => {

        const loadCart = async () => {
            try {
                const savedItems = await getSavedCartItems()
                dispatch(setCartItems(savedItems))
            } catch (error) {
                console.log("Failed to load cart items", error)
            } finally {
                setLoaded(true)
            }
        }

        loadCart()

    }, [dispatch])

    // save cart items whenever they change
    useEffect(() => {
        if (loaded) {
            saveCartItems(items).catch(error => {
                console.log("Failed to save cart items", error)
            })
        }
    }, [items, loaded])

    return null
}