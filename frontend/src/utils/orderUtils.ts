// get the next status of an order
export const getNextOrderStatus = (status: string) => {
    if (status === "pending") {
        return "confirmed"
    }
    if (status === "confirmed") {
        return "preparing"
    }
    if (status === "preparing") {
        return "out_for_delivery"
    }
    if (status === "out_for_delivery") {
        return "delivered"
    }

    return null
}

// get the button title for the next status
export const getOrderAction = (status: string) => {
    if (status === "pending") {
        return "Confirm Order"
    }
    if (status === "confirmed") {
        return "Start Preparing"
    }
    if (status === "preparing") {
        return "Send Out for Delivery"
    }
    if (status === "out_for_delivery") {
        return "Mark as Delivered"
    }
    return ""
}