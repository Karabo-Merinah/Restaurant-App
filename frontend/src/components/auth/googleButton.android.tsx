import { isRunningInExpoGo } from "expo"
import type { GoogleButtonProps } from "./googleButton"

const clientId = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID

// Only load the native library outside Expo Go
const googleSignIn = isRunningInExpoGo()
    ? null
    : require("react-native-nitro-google-signin") as typeof import("react-native-nitro-google-signin")

if (googleSignIn && clientId) {
    googleSignIn.GoogleOneTapSignIn.configure({
        webClientId: clientId
    })
}

export const GoogleButton = ({ onSuccess, onError }: GoogleButtonProps) => {

    if (!googleSignIn) return null

    const { GoogleSignInButton } = googleSignIn

    return (
        <GoogleSignInButton size="wide" colorScheme="light" signInBehavior="buttonFlow" disabled={!clientId} style={{ width: "100%", height: 48 }}
            onSignInSuccess={data => {
                if (data.idToken) {
                    onSuccess(data.idToken)
                } else {
                    onError("Could not retrieve Google credential.")
                }
            }}
            onSignInError={() => {
                onError("Could not complete Google authentication.")
            }}
        />
    )
}