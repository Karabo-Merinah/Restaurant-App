import { MenuOption } from "@/types/menuOption"

export interface CartItem {
    id: string
    menu_item_id: number
    name: string
    image_url: string
    price: number
    quantity: number
    sides: MenuOption[]
    extras: MenuOption[]
    special_instructions: string
}