import { Request, Response } from "express"

interface AddressResult {
    formatted: string
    lat: number
    lon: number
}

export const searchAddresses = async (req: Request, res: Response) => {

    try {
        const { query } = req.body || {}
        const apiKey = process.env.GEOAPIFY_API_KEY

        // check if an address is provided
        if (typeof query !== "string" || query.trim().length < 3 || query.trim().length > 150) {
            return res.status(400).json({ message: "Please enter a valid address." })
        }

        // check if the api key is configured
        if (!apiKey) {
            return res.status(503).json({ message: "Address search is unavailable." })
        }

        // prepare address search parameters
        const params = new URLSearchParams({text: query.trim(), filter: "countrycode:za",
            format: "json",limit: "5",apiKey
        })

        // search for matching addresses
        const response = await fetch(`https://api.geoapify.com/v1/geocode/autocomplete?${params}`, {
            signal: AbortSignal.timeout(8000)
        })

        if (response.status === 429) {
            return res.status(429).json({ message: "Address search limit reached. Please enter your address manually." })
        }

        if (!response.ok) {
            return res.status(502).json({ message: "Could not retrieve addresses." })
        }

        const data = await response.json() as { results: AddressResult[] }

        // get the address and its coordinates
        const addresses = data.results.map(item => ({
            address: item.formatted,
            latitude: item.lat,
            longitude: item.lon
        }))

        return res.status(200).json(addresses)

    } catch (error) {
        return res.status(500).json({ message: "Could not search addresses." })
    }
}