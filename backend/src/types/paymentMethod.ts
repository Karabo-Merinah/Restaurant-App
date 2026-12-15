export interface PaymentMethod {
    id: number
    user_id: number
    cardholder_name: string
    card_type: string
    last_four_digits: string
    expiry_month: number
    expiry_year: number
    is_default: boolean
}

export interface PaymentMethodDetails {
    cardholder_name: string
    card_type: string
    last_four_digits: string
    expiry_month: number
    expiry_year: number
}