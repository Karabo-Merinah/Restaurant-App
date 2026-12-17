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
    const [focused, setFocused] = useState(false)

    return (
        <View style={styles.container}>
            <Text style={styles.label}>{label}</Text>
            <View style={[styles.inputContainer, focused && styles.focusedInput, error && styles.errorBorder]}>
                <TextInput {...props} onFocus={event => {
                    setFocused(true)
                    props.onFocus?.(event)
                }}
                    onBlur={event => {
                        setFocused(false)
                        props.onBlur?.(event)
                    }} style={[styles.input, props.style]} placeholderTextColor={Colors.textSecondary} secureTextEntry={password ? !showPassword : props.secureTextEntry} />
                {password && (
                    <Pressable onPress={() => setShowPassword(!showPassword)} accessibilityLabel={showPassword ? "Hide password" : "Show password"}>
                        {showPassword ? (
                            <EyeOff size={20} color={Colors.primary} />
                        ) : (
                            <Eye size={20} color={Colors.primary} />
                        )}
                    </Pressable>
                )}
            </View>
           {error ? <Text style={styles.error}>{error}</Text> : null}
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
        color: Colors.primary
    },
    inputContainer: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 4,
        paddingHorizontal: 14,
        backgroundColor: Colors.background
    },
    input: {
        flex: 1,
        paddingVertical: 14,
        fontFamily: Fonts.regular,
        fontSize: 14,
        color: Colors.white
    },
    focusedInput: {
        borderColor: Colors.primary
    },
    errorBorder: {
        borderColor: Colors.error
    },
    error: {
        color: Colors.error,
        fontFamily: Fonts.regular,
        fontSize: 12
    }
})