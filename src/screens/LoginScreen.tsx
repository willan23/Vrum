import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Alert,
    Modal,
    ScrollView
} from 'react-native';
import { theme } from '../utils/theme';
import { AuthService } from '../services/AuthService';
import { useAuth } from '../services/AuthContext';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';

export const LoginScreen = () => {
    const { loginAsGuest } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [isRegistering, setIsRegistering] = useState(false);

    // Password reset modal state
    const [isForgotModalVisible, setIsForgotModalVisible] = useState(false);
    const [resetEmail, setResetEmail] = useState('');
    const [resetLoading, setResetLoading] = useState(false);

    const validateEmail = (emailStr: string) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailStr);
    };

    const handleEmailAuth = async () => {
        if (!email.trim() || !password.trim()) {
            Alert.alert('Erro', 'Por favor preencha todos os campos.');
            return;
        }

        if (!validateEmail(email.trim())) {
            Alert.alert('Erro', 'Por favor introduza um email válido.');
            return;
        }

        if (password.length < 6) {
            Alert.alert('Erro', 'A palavra-passe deve ter pelo menos 6 caracteres.');
            return;
        }

        setLoading(true);
        try {
            if (isRegistering) {
                await AuthService.registerWithEmail(email.trim(), password);
            } else {
                await AuthService.loginWithEmail(email.trim(), password);
            }
        } catch (error: any) {
            let message = 'Ocorreu um erro inesperado.';
            if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
                message = 'Email ou palavra-passe incorretos.';
            } else if (error.code === 'auth/email-already-in-use') {
                message = 'Este email já está em utilização.';
            } else if (error.message) {
                message = error.message;
            }
            Alert.alert('Erro de Autenticação', message);
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleAuth = async () => {
        setLoading(true);
        try {
            await AuthService.loginWithGoogle();
        } catch (error: any) {
            console.warn('Google auth warning:', error);
            Alert.alert(
                'Autenticação Google',
                'O popup Google é suportado no ambiente Web. Em mobile nativo ou se preferir, pode entrar como Convidado ou por Email.',
                [
                    { text: 'Entrar como Convidado', onPress: loginAsGuest },
                    { text: 'Ok', style: 'cancel' }
                ]
            );
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async () => {
        if (!resetEmail.trim() || !validateEmail(resetEmail.trim())) {
            Alert.alert('Erro', 'Por favor introduza um email válido para recuperação.');
            return;
        }

        setResetLoading(true);
        try {
            await AuthService.resetPassword(resetEmail.trim());
            Alert.alert(
                'Email Enviado',
                `Enviámos instruções de recuperação de palavra-passe para ${resetEmail.trim()}. Verifique a sua caixa de entrada e spam.`
            );
            setIsForgotModalVisible(false);
            setResetEmail('');
        } catch (error: any) {
            Alert.alert('Erro', 'Não foi possível enviar o email de recuperação. Verifique se o email está correto.');
        } finally {
            setResetLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
                <View style={styles.card}>
                    {/* Header Logo */}
                    <View style={styles.header}>
                        <View style={styles.logoContainer}>
                            <Ionicons name="car-sport" size={54} color={theme.colors.primary} />
                        </View>
                        <Text style={styles.title}>Vrum</Text>
                        <Text style={styles.subtitle}>
                            {isRegistering ? 'Cria a tua conta para começar' : 'Compare preços e economize nas tuas boleias'}
                        </Text>
                    </View>

                    {/* Form Inputs */}
                    <View style={styles.form}>
                        <View style={styles.inputContainer}>
                            <Ionicons
                                name="mail-outline"
                                size={20}
                                color={theme.colors.subtext}
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={styles.input}
                                placeholder="Email (ex: utilizador@email.com)"
                                value={email}
                                onChangeText={setEmail}
                                autoCapitalize="none"
                                keyboardType="email-address"
                            />
                        </View>

                        <View style={styles.inputContainer}>
                            <Ionicons
                                name="lock-closed-outline"
                                size={20}
                                color={theme.colors.subtext}
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={styles.input}
                                placeholder="Palavra-passe"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry
                            />
                        </View>

                        {!isRegistering && (
                            <TouchableOpacity
                                style={styles.forgotButton}
                                onPress={() => {
                                    setResetEmail(email);
                                    setIsForgotModalVisible(true);
                                }}
                            >
                                <Text style={styles.forgotText}>Esqueceste-te da palavra-passe?</Text>
                            </TouchableOpacity>
                        )}

                        {/* Submit Button */}
                        <TouchableOpacity
                            style={[styles.button, { backgroundColor: theme.colors.primary }]}
                            onPress={handleEmailAuth}
                            disabled={loading}
                            activeOpacity={0.8}
                        >
                            {loading ? (
                                <ActivityIndicator color="#FFF" />
                            ) : (
                                <Text style={styles.buttonText}>
                                    {isRegistering ? 'Registar Conta' : 'Iniciar Sessão'}
                                </Text>
                            )}
                        </TouchableOpacity>

                        {/* Guest / Demo Mode Button */}
                        <TouchableOpacity
                            style={styles.guestButton}
                            onPress={loginAsGuest}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="flash-outline" size={18} color={theme.colors.primary} style={{ marginRight: 6 }} />
                            <Text style={styles.guestButtonText}>Continuar como Convidado (Demo)</Text>
                        </TouchableOpacity>

                        {/* Divider */}
                        <View style={styles.dividerContainer}>
                            <View style={styles.divider} />
                            <Text style={styles.dividerText}>OU</Text>
                            <View style={styles.divider} />
                        </View>

                        {/* Google Button */}
                        <TouchableOpacity
                            style={[styles.button, styles.googleButton]}
                            onPress={handleGoogleAuth}
                            disabled={loading}
                            activeOpacity={0.8}
                        >
                            <FontAwesome5 name="google" size={18} color="#EA4335" style={{ marginRight: 10 }} />
                            <Text style={styles.googleButtonText}>Continuar com Google</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Toggle Login/Register */}
                    <TouchableOpacity
                        onPress={() => setIsRegistering(!isRegistering)}
                        style={styles.footer}
                    >
                        <Text style={styles.footerText}>
                            {isRegistering
                                ? 'Já tens conta? Inicia sessão aqui'
                                : 'Ainda não tens conta? Regista-te gratuitamente'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            {/* Forgot Password Modal */}
            <Modal visible={isForgotModalVisible} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Recuperar Palavra-passe</Text>
                            <TouchableOpacity onPress={() => setIsForgotModalVisible(false)}>
                                <Ionicons name="close" size={22} color={theme.colors.text} />
                            </TouchableOpacity>
                        </View>
                        <Text style={styles.modalSubtitle}>
                            Introduz o teu email para receberes um link de redefinição de palavra-passe.
                        </Text>
                        <TextInput
                            style={styles.modalInput}
                            placeholder="Teu email registado"
                            value={resetEmail}
                            onChangeText={setResetEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                        <TouchableOpacity
                            style={styles.modalSendBtn}
                            onPress={handleResetPassword}
                            disabled={resetLoading}
                        >
                            {resetLoading ? (
                                <ActivityIndicator color="#FFF" />
                            ) : (
                                <Text style={styles.modalSendBtnText}>Enviar Email de Recuperação</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    scrollContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: theme.spacing.l,
    },
    card: {
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.xl,
        padding: theme.spacing.l,
        ...theme.shadows.default,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    header: {
        alignItems: 'center',
        marginBottom: theme.spacing.l,
    },
    logoContainer: {
        width: 88,
        height: 88,
        borderRadius: 44,
        backgroundColor: '#F0F8FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: theme.spacing.s,
    },
    title: {
        fontSize: 30,
        fontWeight: '800',
        color: theme.colors.text,
        letterSpacing: 0.5,
    },
    subtitle: {
        fontSize: 14,
        color: theme.colors.subtext,
        marginTop: 4,
        textAlign: 'center',
        lineHeight: 18,
    },
    form: {
        width: '100%',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8F9FA',
        borderRadius: theme.borderRadius.m,
        marginBottom: theme.spacing.m,
        paddingHorizontal: theme.spacing.m,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        height: 50,
    },
    inputIcon: {
        marginRight: theme.spacing.s,
    },
    input: {
        flex: 1,
        height: 50,
        color: theme.colors.text,
        fontSize: 15,
    },
    forgotButton: {
        alignSelf: 'flex-end',
        marginBottom: theme.spacing.m,
    },
    forgotText: {
        fontSize: 12,
        color: theme.colors.primary,
        fontWeight: '600',
    },
    button: {
        height: 50,
        borderRadius: theme.borderRadius.m,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 4,
        flexDirection: 'row',
        ...theme.shadows.default,
    },
    buttonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '700',
    },
    guestButton: {
        height: 48,
        borderRadius: theme.borderRadius.m,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        flexDirection: 'row',
        backgroundColor: '#F0F8FF',
        borderWidth: 1,
        borderColor: '#CCE5FF',
    },
    guestButtonText: {
        color: theme.colors.primary,
        fontSize: 14,
        fontWeight: '700',
    },
    googleButton: {
        backgroundColor: '#FFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    googleButtonText: {
        color: '#333',
        fontSize: 15,
        fontWeight: '600',
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: theme.spacing.m,
    },
    divider: {
        flex: 1,
        height: 1,
        backgroundColor: '#E2E8F0',
    },
    dividerText: {
        paddingHorizontal: theme.spacing.m,
        color: theme.colors.subtext,
        fontSize: 11,
        fontWeight: '700',
    },
    footer: {
        marginTop: theme.spacing.l,
        alignItems: 'center',
    },
    footerText: {
        color: theme.colors.primary,
        fontWeight: '600',
        fontSize: 13,
        textAlign: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: theme.spacing.l,
    },
    modalCard: {
        width: '100%',
        maxWidth: 400,
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.l,
        ...theme.shadows.default,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.text,
    },
    modalSubtitle: {
        fontSize: 13,
        color: theme.colors.subtext,
        marginBottom: theme.spacing.m,
        lineHeight: 18,
    },
    modalInput: {
        height: 48,
        backgroundColor: '#F8F9FA',
        borderRadius: theme.borderRadius.m,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        paddingHorizontal: theme.spacing.m,
        fontSize: 15,
        marginBottom: theme.spacing.m,
    },
    modalSendBtn: {
        backgroundColor: theme.colors.primary,
        height: 48,
        borderRadius: theme.borderRadius.m,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalSendBtnText: {
        color: '#FFF',
        fontSize: 15,
        fontWeight: '700',
    },
});
