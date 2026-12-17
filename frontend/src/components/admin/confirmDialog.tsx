import { View, Text, Modal, StyleSheet } from "react-native"
import { Button } from "@/components/button"
import { Colors } from "@/constants/colors"
import { Fonts } from "@/constants/fonts"

interface ConfirmDialogProps {
    visible: boolean
    title: string
    message: string
    onConfirm: () => void
    onCancel: () => void
    loading?: boolean
    confirmTitle?: string
}

export const ConfirmDialog = ({ visible, title, message, onConfirm, onCancel, loading, confirmTitle = "Confirm" }: ConfirmDialogProps) => {

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={() => {
            if (!loading) onCancel()
        }}>

            <View style={styles.overlay}>
                <View style={styles.container}>
                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.message}>{message}</Text>
                    <Button title={confirmTitle} onPress={onConfirm} loading={loading} disabled={loading} />
                    <Button title="Cancel" outlined onPress={onCancel} disabled={loading} />

                </View>

            </View>

        </Modal>
    )
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.7)",
        alignItems: "center",
        justifyContent: "center",
        padding: 24
    },
    container: {
        width: "100%",
        maxWidth: 420,
        backgroundColor: Colors.background,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        padding: 24,
        gap: 18
    },
    title: {
        fontFamily: Fonts.headingBold,
        fontSize: 24,
        color: Colors.primary
    },
    message: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        color: Colors.textSecondary
    }
})