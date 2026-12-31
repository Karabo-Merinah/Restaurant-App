export interface OrderItemDetails {
    menu_item_id: number
    quantity: number
    sides: number[]
    extras: number[]
    special_instructions?: string
}

export interface CheckoutDetails {
    restaurant_id: number
    items: OrderItemDetails[]
}

export interface PlaceOrderDetails extends CheckoutDetails {
    payment_method_id: number
    delivery_address: string
    delivery_latitude?: number | null
    delivery_longitude?: number | null
    phone_number: string
}

export interface Order {
    id: number
    user_id: number
    restaurant_id: number
    payment_method_id: number
    delivery_address: string
    delivery_latitude: number | null
    delivery_longitude: number | null
    phone_number: string
    subtotal: number
    delivery_fee: number
    total_amount: number
    status: string
    payment_status: string
    created_at: string
}
