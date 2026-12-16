export interface MenuItem {
    id: number
    category_id: number
    category_name?: string
    name: string
    description: string
    price: number | string
    image_url: string
    image_public_id: string
    is_available: boolean
    created_at: string
}