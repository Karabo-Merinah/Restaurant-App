export interface OrderItemDetails {
    menu_item_id: number
    quantity: number
    sides: number[]
    extras: number[]
    special_instructions: string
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

export interface OrderTotal {
    subtotal: number
    delivery_fee: number
    total_amount: number
}

export interface Order {
    id: number
    user_id: number
    restaurant_id: number
    payment_method_id: number
    delivery_address: string
    delivery_latitude?: number | null
    delivery_longitude?: number | null
    phone_number: string
    subtotal: number | string
    delivery_fee: number | string
    total_amount: number | string
    status: string
    payment_status: string
    created_at: string,
    restaurant_name?: string,
    restaurant_image?: string,
    payment_reference?: string | null
}
export interface OrderSide {
    id: number
    side_name: string
    price: number | string
}

export interface OrderExtra {
    id: number
    extra_name: string
    price: number | string
}

export interface OrderItem {
    id: number
    menu_item_id: number | null
    item_name: string
    quantity: number
    price: number | string
    total_price: number | string
    special_instructions: string
    sides: OrderSide[]
    extras: OrderExtra[]
}
export interface AdminOrder extends Order {
    first_name: string
    last_name: string
    email: string
}
