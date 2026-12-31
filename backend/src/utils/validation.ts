// shared validation for postgresql integer ids and restaurant form values
export const isValidId = (value: unknown): value is number => {
    return typeof value === "number" && Number.isInteger(value) && value > 0 && value <= 2147483647
}

// convert the value to a number
export const toNumber = (value: unknown): number => {
    if (typeof value === "number") return value
    if (typeof value === "string" && value.trim()) return Number(value)
    return NaN
}

// check if the text is provided
export const hasText = (value: unknown): value is string => {
    return typeof value === "string" && value.trim().length > 0
}

// check if the phone number contains ten digits and starts with zero
export const isValidPhone = (phone: unknown): phone is string => {
    return typeof phone === "string" && phone.length === 10 && phone.startsWith("0") && phone.split("").every(number => number >= "0" && number <= "9")
}

// check if the price is valid
export const isValidPrice = (price: unknown): price is number => {
    return typeof price === "number" && Number.isFinite(price) && price >= 0 && price <= 99999999.99
}

// check if the card has expired
export const isCardExpired = (month: number, year: number) => {
    const today = new Date()
    return year < today.getFullYear() || (year === today.getFullYear() && month < today.getMonth() + 1)
}

// validate the optional address coordinates
export const isValidCoordinates = (latitude: unknown, longitude: unknown) => {
    if (latitude == null && longitude == null) {
        return true
    }

    return typeof latitude === "number" && Number.isFinite(latitude) && latitude >= -90 && latitude <= 90 &&
        typeof longitude === "number" && Number.isFinite(longitude) && longitude >= -180 && longitude <= 180
}
