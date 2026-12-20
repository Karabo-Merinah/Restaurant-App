import { View, Text, StyleSheet, useWindowDimensions } from "react-native"
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"
import type { GoogleButtonProps } from "./googleButton"

export const GoogleButton = ({ onSuccess, onError }: GoogleButtonProps) => {

    const { width } = useWindowDimensions()
    const clientId = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID

    if (!clientId) {
        return <Text style={styles.error}>Google Sign-In is not configured.</Text>
    }

    return (
        <View style={styles.container}>
            <GoogleOAuthProvider clientId={clientId} onScriptLoadError={() => onError("Unable to load Google Sign-In.")}>
                <GoogleLogin theme="outline" size="large" shape="rectangular" text="continue_with" width={Math.min(width - 48, 400)}
                    onSuccess={response => {
                        if (response.credential) {
                            onSuccess(response.credential)
                        } else {
                            onError("Unable to retrieve Google credentials.")
                        }
                    }}
                    onError={() => onError("Google Sign-In failed. Please try again.")} />
            </GoogleOAuthProvider>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        alignItems: "center"
    },
    error: {
        fontFamily: Fonts.regular,
        fontSize: 12,
        color: Colors.error
    }
})