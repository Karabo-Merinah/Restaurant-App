import { createSlice, PayloadAction } from "@reduxjs/toolkit"
import { CartItem } from "@/types/cart"

interface CartState {
    items: CartItem[]
}

const initialState: CartState = {
    items: []
}

const cartSlice = createSlice({
    name: "cart",
    initialState,
    reducers: {

        // add an item to the cart
        addItem: (state, action: PayloadAction<CartItem>) => {
            state.items.push(action.payload)
        },

        // update a cart item
        updateItem: (state, action: PayloadAction<CartItem>) => {
            const index = state.items.findIndex(item => item.id === action.payload.id)

            if (index !== -1) {
                state.items[index] = action.payload
            }
        },

        // increase item quantity
        increaseQuantity: (state, action: PayloadAction<string>) => {
            const item = state.items.find(item => item.id === action.payload)

            if (item) {
                item.quantity += 1
            }
        },

        // decrease item quantity
        decreaseQuantity: (state, action: PayloadAction<string>) => {
            const item = state.items.find(item => item.id === action.payload)

            if (item && item.quantity > 1) {
                item.quantity -= 1
            }
        },
        // remove an item from the cart
        removeItem: (state, action: PayloadAction<string>) => {
            state.items = state.items.filter(item => item.id !== action.payload)
        },
        // remove all items from the cart
        clearCart: (state) => {
            state.items = []
        },
        // load saved cart items
        setCartItems: (state, action: PayloadAction<CartItem[]>) => {
            state.items = action.payload
        }
    }
})

export const { addItem, updateItem, increaseQuantity, decreaseQuantity, removeItem, clearCart, setCartItems } = cartSlice.actions

export default cartSlice.reducer