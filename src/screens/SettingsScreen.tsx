import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Alert,
    Platform,
    Modal,
    Switch
} from 'react-native';
import { theme } from '../utils/theme';
import { useAuth } from '../services/AuthContext';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { storageService, UserStats } from '../services/StorageService';

export const SettingsScreen = () => {
    const { user, isGuest, logout } = useAuth();
    const navigation = useNavigation();

    const [stats, setStats] = useState<UserStats>({
        totalTrips: 12,
        totalDistanceKm: 120,
        totalCo2SavedKg: 14.5,
        rating: 4.9,
    });

    // Modals state
    const [isTermsVisible, setIsTermsVisible] = useState(false);
    const [isPrivacyVisible, setIsPrivacyVisible] = useState(false);
    const [isNotificationsVisible, setIsNotificationsVisible] = useState(false);
    const [isRegionVisible, setIsRegionVisible] = useState(false);

    // Preferences state
    const [selectedRegion, setSelectedRegion] = useState('Lisboa & Vale do Tejo');
    const [notifPriceAlerts, setNotifPriceAlerts] = useState(true);
    const [notifEcoReport, setNotifEcoReport] = useState(true);
    const [notifPromos, setNotifPromos] = useState(true);

    const REGIONS = [
        'Lisboa & Vale do Tejo',
        'Porto & Grande Porto',
        'Coimbra & Centro',
        'Braga & Minho',
        'Faro & Algarve',
        'Madrid & Região',
    ];

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        const userStats = await storageService.getUserStats();
        setStats(userStats);
    };

    const handleLogout = async () => {
        Alert.alert('Terminar Sessão', 'Tens a certeza que queres sair da tua conta?', [
            { text: 'Cancelar', style: 'cancel' },
            {
                text: 'Sair',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await logout();
                    } catch (e) {
                        console.error(e);
                    }
                },
            },
        ]);
    };

    const SettingItem = ({ icon, label, value, onPress, color = theme.colors.text }: any) => (
        <TouchableOpacity style={styles.item} onPress={onPress} activeOpacity={0.7}>
            <View style={styles.itemLeft}>
                <Ionicons name={icon} size={22} color={theme.colors.subtext} />
                <Text style={[styles.itemLabel, { color }]}>{label}</Text>
            </View>
            <View style={styles.itemRight}>
                {value && <Text style={styles.itemValue}>{value}</Text>}
                <Ionicons name="chevron-forward" size={18} color={theme.colors.subtext} />
            </View>
        </TouchableOpacity>
    );

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Definições</Text>
            </View>

            {/* Profile Banner */}
            <View style={styles.profileSection}>
                <View style={styles.avatarContainer}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarInitial}>
                            {user?.displayName?.[0] || user?.email?.[0]?.toUpperCase() || 'V'}
                        </Text>
                    </View>
                    <TouchableOpacity
                        style={styles.editBadge}
                        onPress={() => navigation.navigate('ProfileEdit' as never)}
                    >
                        <MaterialIcons name="edit" size={16} color="#FFF" />
                    </TouchableOpacity>
                </View>
                <Text style={styles.userName}>{user?.displayName || 'Utilizador Vrum'}</Text>
                <Text style={styles.userEmail}>
                    {user?.email} {isGuest && '(Modo Convidado)'}
                </Text>
            </View>

            {/* Activity Summary */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>RESUMO DE ATIVIDADE</Text>
                <View style={styles.activityCard}>
                    <View style={styles.activityItem}>
                        <Text style={styles.activityValue}>{stats.totalTrips}</Text>
                        <Text style={styles.activityLabel}>Viagens</Text>
                    </View>
                    <View style={[styles.activityItem, styles.activityBorder]}>
                        <Text style={styles.activityValue}>{stats.totalDistanceKm}km</Text>
                        <Text style={styles.activityLabel}>Percorridos</Text>
                    </View>
                    <View style={styles.activityItem}>
                        <Text style={[styles.activityValue, { color: theme.colors.success }]}>
                            {stats.totalCo2SavedKg}kg
                        </Text>
                        <Text style={styles.activityLabel}>CO₂ Poupado 🌱</Text>
                    </View>
                </View>
            </View>

            {/* Account Settings */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>CONTA & PAGAMENTOS</Text>
                <SettingItem
                    icon="person-outline"
                    label="Informações Pessoais"
                    onPress={() => navigation.navigate('ProfileEdit' as never)}
                />
                <SettingItem
                    icon="wallet-outline"
                    label="Métodos de Pagamento & Cupons"
                    onPress={() => navigation.navigate('Payments' as never)}
                />
                <SettingItem
                    icon="time-outline"
                    label="Histórico de Viagens & Recibos"
                    onPress={() => navigation.navigate('History' as never)}
                />
            </View>

            {/* Preferences */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>PREFERÊNCIAS</Text>
                <SettingItem
                    icon="notifications-outline"
                    label="Notificações"
                    value={notifPriceAlerts ? 'Ativas' : 'Silenciadas'}
                    onPress={() => setIsNotificationsVisible(true)}
                />
                <SettingItem
                    icon="location-outline"
                    label="Região / Cidade"
                    value={selectedRegion.split(' ')[0]}
                    onPress={() => setIsRegionVisible(true)}
                />
                <SettingItem
                    icon="leaf-outline"
                    label="Modo Eco-Prioritário"
                    value="Ativo 🌱"
                />
            </View>

            {/* Support & Legal */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>SUPORTE & LEGAL</Text>
                <SettingItem
                    icon="help-circle-outline"
                    label="Centro de Ajuda & FAQ"
                    onPress={() => navigation.navigate('Help' as never)}
                />
                <SettingItem
                    icon="document-text-outline"
                    label="Termos de Utilização"
                    onPress={() => setIsTermsVisible(true)}
                />
                <SettingItem
                    icon="shield-checkmark-outline"
                    label="Política de Privacidade"
                    onPress={() => setIsPrivacyVisible(true)}
                />
            </View>

            {/* Logout Button */}
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.8}>
                <Ionicons name="log-out-outline" size={22} color={theme.colors.danger} />
                <Text style={styles.logoutText}>Terminar Sessão</Text>
            </TouchableOpacity>

            <View style={styles.footer}>
                <Text style={styles.version}>Vrum v1.0.0 • Feito com ❤️ para mobilidade sustentável</Text>
            </View>

            {/* Terms Modal */}
            <Modal visible={isTermsVisible} animationType="slide">
                <View style={styles.legalModal}>
                    <View style={styles.legalModalHeader}>
                        <Text style={styles.legalModalTitle}>Termos de Utilização</Text>
                        <TouchableOpacity onPress={() => setIsTermsVisible(false)}>
                            <Ionicons name="close" size={24} color={theme.colors.text} />
                        </TouchableOpacity>
                    </View>
                    <ScrollView style={styles.legalModalContent}>
                        <Text style={styles.legalHeading}>1. Sobre o Vrum</Text>
                        <Text style={styles.legalText}>
                            O Vrum é um agregador e comparador independente de preços de serviços de transporte e mobilidade urbana (como Uber, Bolt e trotinetes elétricas). O Vrum não opera veículos nem presta diretamente serviços de transporte de passageiros.
                        </Text>
                        <Text style={styles.legalHeading}>2. Estimativas de Preço e Tarifas Dinâmicas</Text>
                        <Text style={styles.legalText}>
                            Os preços exibidos são estimativas baseadas em tarifas oficiais, distâncias rodoviárias calculadas e fatores de tráfego. O valor final cobrado é de exclusiva responsabilidade da plataforma de transporte selecionada (Uber, Bolt, etc.).
                        </Text>
                        <Text style={styles.legalHeading}>3. Responsabilidade e Reservas</Text>
                        <Text style={styles.legalText}>
                            Ao selecionar uma boleia, o utilizador é redirecionado via Deep Link ou Web para a aplicação nativa do prestador de serviço para confirmação e pagamento final.
                        </Text>
                        <Text style={styles.legalHeading}>4. Propriedade Intelectual</Text>
                        <Text style={styles.legalText}>
                            Todas as marcas, logótipos e nomes comerciais de terceiros pertencem aos seus respetivos titulares legais e são utilizados estritamente para fins de identificação dos serviços comparados.
                        </Text>
                    </ScrollView>
                </View>
            </Modal>

            {/* Privacy Policy Modal */}
            <Modal visible={isPrivacyVisible} animationType="slide">
                <View style={styles.legalModal}>
                    <View style={styles.legalModalHeader}>
                        <Text style={styles.legalModalTitle}>Política de Privacidade</Text>
                        <TouchableOpacity onPress={() => setIsPrivacyVisible(false)}>
                            <Ionicons name="close" size={24} color={theme.colors.text} />
                        </TouchableOpacity>
                    </View>
                    <ScrollView style={styles.legalModalContent}>
                        <Text style={styles.legalHeading}>1. Dados Recolhidos</Text>
                        <Text style={styles.legalText}>
                            O Vrum recolhe dados essenciais para o funcionamento do serviço: localização geográfica no momento da pesquisa de rotas (apenas com o seu consentimento explícito), histórico local de buscas e preferências de utilização.
                        </Text>
                        <Text style={styles.legalHeading}>2. Uso dos Dados de Localização</Text>
                        <Text style={styles.legalText}>
                            A sua localização em tempo real é utilizada exclusivamente para calcular distâncias e estimar os custos de deslocação até ao seu destino pretendido. Os dados não são vendidos a entidades terceiras.
                        </Text>
                        <Text style={styles.legalHeading}>3. Armazenamento e Segurança</Text>
                        <Text style={styles.legalText}>
                            As suas preferências e histórico são armazenados em segurança no seu dispositivo e na infraestrutura em conformidade com o RGPD (Regulamento Geral sobre a Proteção de Dados da União Europeia).
                        </Text>
                    </ScrollView>
                </View>
            </Modal>

            {/* Notifications Preferences Modal */}
            <Modal visible={isNotificationsVisible} transparent animationType="fade">
                <View style={styles.modalBackdrop}>
                    <View style={styles.prefModalCard}>
                        <View style={styles.prefModalHeader}>
                            <Text style={styles.prefModalTitle}>Notificações</Text>
                            <TouchableOpacity onPress={() => setIsNotificationsVisible(false)}>
                                <Ionicons name="close" size={22} color={theme.colors.text} />
                            </TouchableOpacity>
                        </View>
                        <View style={styles.prefRow}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.prefRowTitle}>Alertas de Preço Baixo</Text>
                                <Text style={styles.prefRowSubtitle}>Notificar quando as tarifas dinâmicas baixarem</Text>
                            </View>
                            <Switch value={notifPriceAlerts} onValueChange={setNotifPriceAlerts} />
                        </View>
                        <View style={styles.prefRow}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.prefRowTitle}>Relatório Semanal Eco 🌱</Text>
                                <Text style={styles.prefRowSubtitle}>Resumo de CO₂ poupado nas tuas viagens</Text>
                            </View>
                            <Switch value={notifEcoReport} onValueChange={setNotifEcoReport} />
                        </View>
                        <View style={styles.prefRow}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.prefRowTitle}>Cupons e Promoções</Text>
                                <Text style={styles.prefRowSubtitle}>Descontos exclusivos em boleias</Text>
                            </View>
                            <Switch value={notifPromos} onValueChange={setNotifPromos} />
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Region Picker Modal */}
            <Modal visible={isRegionVisible} transparent animationType="fade">
                <View style={styles.modalBackdrop}>
                    <View style={styles.prefModalCard}>
                        <View style={styles.prefModalHeader}>
                            <Text style={styles.prefModalTitle}>Selecionar Região</Text>
                            <TouchableOpacity onPress={() => setIsRegionVisible(false)}>
                                <Ionicons name="close" size={22} color={theme.colors.text} />
                            </TouchableOpacity>
                        </View>
                        {REGIONS.map((region) => (
                            <TouchableOpacity
                                key={region}
                                style={[
                                    styles.regionItem,
                                    selectedRegion === region && styles.regionItemSelected,
                                ]}
                                onPress={() => {
                                    setSelectedRegion(region);
                                    setIsRegionVisible(false);
                                }}
                            >
                                <Text
                                    style={[
                                        styles.regionItemText,
                                        selectedRegion === region && styles.regionItemTextSelected,
                                    ]}
                                >
                                    {region}
                                </Text>
                                {selectedRegion === region && (
                                    <Ionicons name="checkmark" size={20} color={theme.colors.primary} />
                                )}
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </Modal>
        </ScrollView>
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
        padding: theme.spacing.m,
        paddingTop: Platform.OS === 'ios' ? 50 : 35,
        backgroundColor: theme.colors.card,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
        ...theme.shadows.default,
    },
    backButton: {
        marginRight: theme.spacing.m,
        padding: 4,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: theme.colors.text,
    },
    profileSection: {
        alignItems: 'center',
        paddingVertical: theme.spacing.l,
        backgroundColor: theme.colors.card,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: theme.spacing.s,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: theme.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: '#FFF',
        ...theme.shadows.default,
    },
    avatarInitial: {
        fontSize: 32,
        color: '#FFF',
        fontWeight: '800',
    },
    editBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: theme.colors.primary,
        width: 28,
        height: 28,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#FFF',
    },
    userName: {
        fontSize: 20,
        fontWeight: '700',
        color: theme.colors.text,
    },
    userEmail: {
        fontSize: 13,
        color: theme.colors.subtext,
        marginTop: 2,
    },
    section: {
        marginTop: theme.spacing.m,
        backgroundColor: theme.colors.card,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#F0F0F0',
    },
    sectionTitle: {
        fontSize: 11,
        fontWeight: '700',
        color: theme.colors.subtext,
        marginLeft: theme.spacing.m,
        marginTop: theme.spacing.m,
        marginBottom: theme.spacing.xs,
        letterSpacing: 0.8,
    },
    activityCard: {
        flexDirection: 'row',
        paddingVertical: theme.spacing.m,
        backgroundColor: theme.colors.card,
    },
    activityItem: {
        flex: 1,
        alignItems: 'center',
    },
    activityBorder: {
        borderLeftWidth: 1,
        borderRightWidth: 1,
        borderColor: '#F0F0F0',
    },
    activityValue: {
        fontSize: 20,
        fontWeight: '800',
        color: theme.colors.text,
    },
    activityLabel: {
        fontSize: 11,
        color: theme.colors.subtext,
        marginTop: 2,
        fontWeight: '600',
    },
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 14,
        paddingHorizontal: theme.spacing.m,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
    },
    itemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    itemLabel: {
        fontSize: 15,
        marginLeft: theme.spacing.m,
        fontWeight: '500',
    },
    itemRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    itemValue: {
        fontSize: 13,
        color: theme.colors.subtext,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: theme.spacing.l,
        backgroundColor: theme.colors.card,
        paddingVertical: theme.spacing.m,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#F0F0F0',
        gap: 8,
    },
    logoutText: {
        fontSize: 15,
        fontWeight: '700',
        color: theme.colors.danger,
    },
    footer: {
        padding: theme.spacing.l,
        alignItems: 'center',
        marginBottom: theme.spacing.xl,
    },
    version: {
        fontSize: 11,
        color: theme.colors.subtext,
        textAlign: 'center',
    },
    legalModal: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    legalModalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: theme.spacing.l,
        paddingTop: Platform.OS === 'ios' ? 50 : 35,
        backgroundColor: theme.colors.card,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    legalModalTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.text,
    },
    legalModalContent: {
        padding: theme.spacing.l,
    },
    legalHeading: {
        fontSize: 15,
        fontWeight: '700',
        color: theme.colors.text,
        marginTop: theme.spacing.m,
        marginBottom: 4,
    },
    legalText: {
        fontSize: 13,
        color: theme.colors.subtext,
        lineHeight: 20,
        marginBottom: theme.spacing.s,
    },
    modalBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: theme.spacing.l,
    },
    prefModalCard: {
        width: '100%',
        maxWidth: 400,
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.l,
        ...theme.shadows.default,
    },
    prefModalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.m,
    },
    prefModalTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.text,
    },
    prefRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
    },
    prefRowTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.text,
    },
    prefRowSubtitle: {
        fontSize: 11,
        color: theme.colors.subtext,
        marginTop: 2,
    },
    regionItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: theme.spacing.s,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
    },
    regionItemSelected: {
        backgroundColor: '#F0F8FF',
        borderRadius: theme.borderRadius.m,
    },
    regionItemText: {
        fontSize: 14,
        color: theme.colors.text,
    },
    regionItemTextSelected: {
        fontWeight: '700',
        color: theme.colors.primary,
    },
});
