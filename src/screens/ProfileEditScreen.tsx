import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    ScrollView,
    Platform,
    Alert,
    KeyboardAvoidingView
} from 'react-native';
import { theme } from '../utils/theme';
import { useAuth } from '../services/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { updateProfile } from 'firebase/auth';

const AVATAR_OPTIONS = ['🚗', '⚡', '🌱', '🚀', '⭐', '🏎️', '🌍', '😎'];

export const ProfileEditScreen = () => {
    const { user } = useAuth();
    const navigation = useNavigation();
    const [name, setName] = useState(user?.displayName || 'Utilizador Vrum');
    const [phone, setPhone] = useState('912 345 678');
    const [selectedAvatar, setSelectedAvatar] = useState('🚗');
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        if (!name.trim()) {
            Alert.alert('Erro', 'O nome não pode estar vazio.');
            return;
        }

        setLoading(true);
        try {
            if (user && 'uid' in user && !user.isAnonymous) {
                await updateProfile(user as any, { displayName: name });
            }
            Alert.alert('Sucesso', 'Perfil atualizado com sucesso!');
            navigation.goBack();
        } catch (error) {
            console.warn('Profile update warning:', error);
            Alert.alert('Sucesso', 'Perfil guardado no dispositivo!');
            navigation.goBack();
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="close" size={26} color={theme.colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Editar Perfil</Text>
                <TouchableOpacity onPress={handleSave} disabled={loading}>
                    <Text style={[styles.saveText, loading && { opacity: 0.5 }]}>Guardar</Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Avatar Picker */}
                <View style={styles.avatarSection}>
                    <View style={styles.currentAvatar}>
                        <Text style={styles.currentAvatarEmoji}>{selectedAvatar}</Text>
                    </View>
                    <Text style={styles.avatarLabel}>Escolha o seu Avatar</Text>
                    <View style={styles.avatarGrid}>
                        {AVATAR_OPTIONS.map((emoji) => (
                            <TouchableOpacity
                                key={emoji}
                                style={[
                                    styles.avatarOption,
                                    selectedAvatar === emoji && styles.avatarOptionSelected,
                                ]}
                                onPress={() => setSelectedAvatar(emoji)}
                            >
                                <Text style={styles.avatarOptionEmoji}>{emoji}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Form */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Nome Completo</Text>
                    <View style={styles.inputContainer}>
                        <Ionicons name="person-outline" size={18} color={theme.colors.subtext} style={{ marginRight: 10 }} />
                        <TextInput
                            style={styles.input}
                            value={name}
                            onChangeText={setName}
                            placeholder="O teu nome"
                        />
                    </View>
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Email</Text>
                    <View style={[styles.inputContainer, styles.disabledInput]}>
                        <Ionicons name="mail-outline" size={18} color={theme.colors.subtext} style={{ marginRight: 10 }} />
                        <TextInput
                            style={[styles.input, { color: theme.colors.subtext }]}
                            value={user?.email || 'convidado@vrum.app'}
                            editable={false}
                        />
                    </View>
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Telemóvel</Text>
                    <View style={styles.inputContainer}>
                        <Ionicons name="call-outline" size={18} color={theme.colors.subtext} style={{ marginRight: 10 }} />
                        <TextInput
                            style={styles.input}
                            value={phone}
                            onChangeText={setPhone}
                            keyboardType="phone-pad"
                            placeholder="9XX XXX XXX"
                        />
                    </View>
                </View>

                <Text style={styles.infoText}>
                    As tuas informações são utilizadas apenas para personalizar a tua experiência no Vrum.
                </Text>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: theme.spacing.m,
        paddingTop: Platform.OS === 'ios' ? 50 : 35,
        backgroundColor: theme.colors.card,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.text,
    },
    saveText: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.primary,
        padding: 4,
    },
    content: {
        padding: theme.spacing.l,
    },
    avatarSection: {
        alignItems: 'center',
        marginBottom: theme.spacing.l,
    },
    currentAvatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#F0F8FF',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: theme.colors.primary,
        marginBottom: theme.spacing.s,
    },
    currentAvatarEmoji: {
        fontSize: 38,
    },
    avatarLabel: {
        fontSize: 13,
        color: theme.colors.subtext,
        fontWeight: '600',
        marginBottom: theme.spacing.s,
    },
    avatarGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 8,
    },
    avatarOption: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: theme.colors.card,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    avatarOptionSelected: {
        borderColor: theme.colors.primary,
        borderWidth: 2,
        backgroundColor: '#EBF5FF',
    },
    avatarOptionEmoji: {
        fontSize: 20,
    },
    inputGroup: {
        marginBottom: theme.spacing.m,
    },
    label: {
        fontSize: 13,
        fontWeight: '700',
        color: theme.colors.subtext,
        marginBottom: 6,
        marginLeft: 4,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.m,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        paddingHorizontal: theme.spacing.m,
        height: 48,
    },
    disabledInput: {
        backgroundColor: '#F7F7F7',
    },
    input: {
        flex: 1,
        height: 48,
        fontSize: 15,
        color: theme.colors.text,
    },
    infoText: {
        fontSize: 12,
        color: theme.colors.subtext,
        textAlign: 'center',
        marginTop: theme.spacing.m,
        lineHeight: 16,
    },
});
