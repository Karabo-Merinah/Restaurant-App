import { View, Text, TextInput, TextInputProps, StyleSheet, Pressable } from "react-native"
import { Eye, EyeOff } from "lucide-react-native"
import { useState } from "react"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface InputProps extends TextInputProps {
    label: string
    error?: string
    password?: boolean
}

export const Input = ({ label, error, password = false, ...props }: InputProps) => {

    const [showPassword, setShowPassword] = useState(false)

    return (
        <View style={styles.container}>
            <Text style={styles.label}>{label}</Text>
            <View style={[styles.inputContainer, error && styles.errorBorder]}>
                <TextInput{...props} style={[styles.input, props.style]} placeholderTextColor={`${Colors.secondary}99`}secureTextEntry={password ? !showPassword : props.secureTextEntry}/>
                {password && (
                    <Pressable onPress={() => setShowPassword(!showPassword)} accessibilityLabel={showPassword ? "Hide password" : "Show password"} >
                        {showPassword ? (
                            <EyeOff size={20} color={Colors.secondary} />
                        ) : (
                            <Eye size={20} color={Colors.secondary} />
                        )}
                    </Pressable>
                )}
            </View>
            {error && <Text style={styles.error}>{error}</Text>}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        gap: 6
    },
    label: {
        fontFamily: Fonts.medium,
        fontSize: 14,
        color: Colors.secondary
    },
    inputContainer: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: `${Colors.secondary}66`,
        borderRadius: 10,
        paddingHorizontal: 14,
        backgroundColor: Colors.white
    },
    input: {
        flex: 1,
        paddingVertical: 14,
        fontFamily: Fonts.regular,
        fontSize: 14,
        color: Colors.secondary
    },
    errorBorder: {
        borderColor: Colors.primary
    },
    error: {
        color: Colors.secondary,
        fontFamily: Fonts.regular,
        fontSize: 12
    }
})