export interface Category {
    id: number
    restaurant_id: number
    name: string
    description: string | null
    image_url: string | null
    image_public_id: string | null
}

export interface CategoryDetails {
    restaurant_id: number
    name: string
    description: string
}