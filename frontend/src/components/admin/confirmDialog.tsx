import { View, Text, Modal, ScrollView, StyleSheet } from "react-native"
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

export const ConfirmDialog = ({ visible, title, message, onConfirm, onCancel, loading = false, confirmTitle = "Confirm" }: ConfirmDialogProps) => {

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={() => {
            if (!loading) onCancel()
        }}>
            <View style={styles.overlay}>
                <View style={styles.container} accessibilityViewIsModal>
                    <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} bounces={false} contentContainerStyle={styles.content}>
                        <Text style={styles.title}>{title}</Text>
                        <Text style={styles.message}>{message}</Text>
                        <View style={styles.buttons}>
                            <Button title={confirmTitle} onPress={onConfirm} loading={loading} disabled={loading} />
                            <Button title="Cancel" outlined onPress={onCancel} disabled={loading} />
                        </View>
                    </ScrollView>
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
        maxHeight: "90%",
        backgroundColor: "#1D1D1D",
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8
    },
    scroll: {
        flexGrow: 0
    },
    content: {
        padding: 24,
        gap: 12
    },
    title: {
        fontFamily: Fonts.headingBold,
        fontSize: 24,
        color: Colors.primary
    },
    message: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        lineHeight: 22,
        color: Colors.textSecondary
    },
    buttons: {
        gap: 10,
        marginTop: 8
    }
})
