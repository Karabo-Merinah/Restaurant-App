export interface Restaurant {
    id: number
    name: string
    description: string
    address: string
    phone_number: string
    email: string
    opening_time: string
    closing_time: string
    image_url: string | null
    image_public_id: string | null
    created_at: Date
}

export interface RestaurantDetails {
    name: string
    description: string
    address: string
    phone_number: string
    email: string
    opening_time: string
    closing_time: string
}