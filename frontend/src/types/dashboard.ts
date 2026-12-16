export interface DashboardStats {
    total_customers: number | string
    total_orders: number | string
    total_revenue: number | string
    total_menu_items: number | string
}

export interface OrderStatusData {
    status: string
    total_orders: number | string
}

export interface RevenueData {
    month: string
    total_revenue: number | string
}

export interface PopularItem {
    item_name: string
    total_quantity: number | string
}