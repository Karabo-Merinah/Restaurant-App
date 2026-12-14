export interface MenuItem {
    id: number
    category_id: number
    name: string
    description: string | null
    price: number
    image_url: string | null
    image_public_id: string | null
    is_available: boolean
    created_at: Date
}

export interface MenuItemDetails {
    category_id: number
    name: string
    description: string
    price: number
    is_available: boolean
}