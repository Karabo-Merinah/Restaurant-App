export interface DashboardStats {
    total_customers: number
    total_orders: number
    total_revenue: number
    total_menu_items: number
}

export interface OrderStatusData {
    status: string
    total_orders: number
}

export interface RevenueData {
    month: number
    revenue: number
}

export interface PopularItem {
    menu_item_id: number | null
    item_name: string
    total_ordered: number
}