import { Slot } from "expo-router"
import { useFonts } from "expo-font"
import { PlayfairDisplay_600SemiBold, PlayfairDisplay_700Bold } from "@expo-google-fonts/playfair-display"
import { Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold } from "@expo-google-fonts/poppins"
import { Provider } from "react-redux"
import { store } from "@/store/store"
import "../global.css"
import { CartPersistence } from "@/components/customer/cartPersistence"
import { AuthPersistence } from "@/components/auth/authPersistence"
import Head from "expo-router/head"

export default function RootLayout() {
  // load application fonts
  const [fontsLoaded, error] = useFonts({
    PlayfairDisplay_600SemiBold,
    PlayfairDisplay_700Bold,
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold
  })

  if (!fontsLoaded && !error) {
    return null
  }

  return (
    <Provider store={store}>
      <CartPersistence />
      <Head>
        <title>Terra & Thyme</title>
      </Head>
      <AuthPersistence>
        <Slot />
      </AuthPersistence>

    </Provider>
  )
}