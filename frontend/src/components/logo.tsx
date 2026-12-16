import { Image, StyleSheet } from "react-native"

export const Logo = () => {
    return (
        <Image source={require("../../assets/images/logo.png")} style={styles.logo} resizeMode="contain" accessibilityLabel="Terra & Thyme"/>
    )
}

const styles = StyleSheet.create({
    logo: {
        width: "100%",
        maxWidth: 280,
        height: 100,
        alignSelf: "center"
    }
})