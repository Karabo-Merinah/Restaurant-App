import { CartItem } from "@/types/cart"

// calculate the total price of a cart item
export const calculateItemTotal = (item: CartItem) => {
    const extrasTotal = item.extras.reduce((total, extra) => total + Number(extra.price), 0)

    return (item.price + extrasTotal) * item.quantity
}

// calculate the cart subtotal
export const calculateCartSubtotal = (items: CartItem[]) => {
    return items.reduce((total, item) => total + calculateItemTotal(item), 0)
}

// calculate the total number of items
export const calculateCartCount = (items: CartItem[]) => {
    return items.reduce((total, item) => total + item.quantity, 0)
}