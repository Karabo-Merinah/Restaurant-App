import { useWindowDimensions } from "react-native"
import { useState, useEffect } from "react"
import { MobileOnboarding } from "@/components/onboarding/mobileOnboarding"
import { DesktopOnboarding } from "@/components/onboarding/desktopOnboarding"

export default function Onboarding() {

    const { width } = useWindowDimensions()
    const [ready, setReady] = useState(false)

    // wait until the application is ready
    useEffect(() => {
        setReady(true)
    }, [])

    if (!ready) {
        return null
    }

    if (width >= 1000) {
        return <DesktopOnboarding />
    }

    return <MobileOnboarding />
}