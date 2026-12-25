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
            <View style={[styles.inputContainer, focused && styles.focusedInput, error ? styles.errorBorder : undefined, props.editable === false && styles.disabled]}>
                <TextInput {...props} onFocus={event => {
                    setFocused(true)
                    props.onFocus?.(event)
                }} onBlur={event => {
                    setFocused(false)
                    props.onBlur?.(event)
                }} style={[styles.input, props.multiline && styles.multiline, props.style]} placeholderTextColor={Colors.textSecondary} secureTextEntry={password ? !showPassword : props.secureTextEntry} accessibilityLabel={props.accessibilityLabel || label} />

                {password && (
                    <Pressable style={styles.passwordButton} onPress={() => setShowPassword(!showPassword)} accessibilityRole="button" accessibilityLabel={showPassword ? "Hide password" : "Show password"}>
                        {showPassword ? <EyeOff size={20} color={Colors.primary} /> : <Eye size={20} color={Colors.primary} />}
                    </Pressable>
                )}
            </View>
            {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        gap: 8
    },
    label: {
        fontFamily: Fonts.medium,
        fontSize: 13,
        color: Colors.primary
    },
    inputContainer: {
        minHeight: 50,
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: Colors.inputBorder,
        borderRadius: 6,
        paddingHorizontal: 14,
        backgroundColor: Colors.surface
    },
    input: {
        flex: 1,
        minWidth: 0,
        paddingVertical: 12,
        fontFamily: Fonts.regular,
        fontSize: 14,
        color: Colors.text
    },
    multiline: {
        minHeight: 100,
        textAlignVertical: "top"
    },
    passwordButton: {
        minWidth: 44,
        minHeight: 44,
        alignItems: "center",
        justifyContent: "center"
    },
    focusedInput: {
        borderColor: Colors.primary
    },
    errorBorder: {
        borderColor: Colors.errorText
    },
    error: {
        color: Colors.errorText,
        fontFamily: Fonts.regular,
        fontSize: 12
    },
    disabled: {
        opacity: 0.5
    }
})