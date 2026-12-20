import {
    GoogleOneTapSignIn,
    GoogleSignInButton
} from "react-native-nitro-google-signin"
import type { GoogleButtonProps } from "./googleButton"

const clientId = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID

// configure Google authentication
if (clientId) {
    GoogleOneTapSignIn.configure({
        webClientId: clientId
    })
}

export const GoogleButton = ({ onSuccess, onError }: GoogleButtonProps) => {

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