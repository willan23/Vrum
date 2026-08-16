import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Platform,
    Modal,
    TextInput,
    Alert
} from 'react-native';
import { theme } from '../utils/theme';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { storageService, PaymentMethodItem, PromoCoupon } from '../services/StorageService';

export const PaymentsScreen = () => {
    const navigation = useNavigation();
    const [methods, setMethods] = useState<PaymentMethodItem[]>([]);
    const [activeCoupon, setActiveCoupon] = useState<PromoCoupon | null>(null);
    const [couponInput, setCouponInput] = useState('');
    const [isAddModalVisible, setIsAddModalVisible] = useState(false);

    // New card form state
    const [cardNumber, setCardNumber] = useState('');
    const [cardHolder, setCardHolder] = useState('');
    const [cardExpiry, setCardExpiry] = useState('');
    const [cardCvv, setCardCvv] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const payMethods = await storageService.getPaymentMethods();
        setMethods(payMethods);
        const coupon = await storageService.getActiveCoupon();
        setActiveCoupon(coupon);
    };

    const handleSetDefault = async (id: string) => {
        await storageService.setDefaultPaymentMethod(id);
        const updated = await storageService.getPaymentMethods();
        setMethods(updated);
    };

    const handleDeleteMethod = (id: string) => {
        Alert.alert(
            'Remover Método',
            'Desejas remover este método de pagamento?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Remover',
                    style: 'destructive',
                    onPress: async () => {
                        await storageService.removePaymentMethod(id);
                        const updated = await storageService.getPaymentMethods();
                        setMethods(updated);
                    },
                },
            ]
        );
    };

    const handleAddCard = async () => {
        if (!cardNumber.trim() || cardNumber.length < 12) {
            Alert.alert('Erro', 'Por favor insira um número de cartão válido.');
            return;
        }
        if (!cardHolder.trim()) {
            Alert.alert('Erro', 'Por favor insira o nome do titular.');
            return;
        }
        if (!cardExpiry.trim() || !cardExpiry.includes('/')) {
            Alert.alert('Erro', 'Por favor insira a validade no formato MM/AA.');
            return;
        }

        const last4 = cardNumber.slice(-4);
        const brand = cardNumber.startsWith('4') ? 'Visa' : 'Mastercard';

        await storageService.addPaymentMethod({
            type: 'card',
            brand,
            last4,
            holderName: cardHolder,
            isDefault: methods.length === 0,
        });

        // Reset form
        setCardNumber('');
        setCardHolder('');
        setCardExpiry('');
        setCardCvv('');
        setIsAddModalVisible(false);

        const updated = await storageService.getPaymentMethods();
        setMethods(updated);
        Alert.alert('Sucesso', 'Cartão adicionado com sucesso!');
    };

    const handleApplyCoupon = async () => {
        if (!couponInput.trim()) return;

        const result = await storageService.applyCoupon(couponInput);
        if (result.success && result.coupon) {
            setActiveCoupon(result.coupon);
            setCouponInput('');
            Alert.alert('Cupão Ativado 🎉', result.message);
        } else {
            Alert.alert('Cupão Inválido', result.message);
        }
    };

    const handleRemoveCoupon = async () => {
        await storageService.removeActiveCoupon();
        setActiveCoupon(null);
        Alert.alert('Cupão Removido', 'O cupão foi desativado.');
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Métodos de Pagamento</Text>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Promo Code Section */}
                <View style={styles.promoSection}>
                    <Text style={styles.sectionTitle}>CUPÃO DE DESCONTO</Text>
                    {activeCoupon ? (
                        <View style={styles.activeCouponCard}>
                            <View style={styles.couponLeft}>
                                <Ionicons name="pricetag" size={22} color={theme.colors.success} />
                                <View style={{ marginLeft: 10 }}>
                                    <Text style={styles.activeCouponCode}>{activeCoupon.code}</Text>
                                    <Text style={styles.activeCouponDesc}>{activeCoupon.description}</Text>
                                </View>
                            </View>
                            <TouchableOpacity onPress={handleRemoveCoupon} style={styles.removeCouponBtn}>
                                <Ionicons name="close-circle" size={22} color={theme.colors.danger} />
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View style={styles.couponInputRow}>
                            <TextInput
                                style={styles.couponInput}
                                placeholder="Insere o código (ex: VRUM10)"
                                value={couponInput}
                                onChangeText={setCouponInput}
                                autoCapitalize="characters"
                            />
                            <TouchableOpacity
                                style={[styles.applyCouponBtn, !couponInput.trim() && { opacity: 0.5 }]}
                                onPress={handleApplyCoupon}
                                disabled={!couponInput.trim()}
                            >
                                <Text style={styles.applyCouponBtnText}>Aplicar</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                {/* Available Coupons Banner */}
                <View style={styles.promoHintBox}>
                    <Ionicons name="bulb-outline" size={18} color="#D97706" />
                    <Text style={styles.promoHintText}>
                        Experimenta <Text style={{ fontWeight: 'bold' }}>VRUM10</Text> (-10%), <Text style={{ fontWeight: 'bold' }}>ECOFREE</Text> (-5€) ou <Text style={{ fontWeight: 'bold' }}>BEMVINDO</Text> (-3€).
                    </Text>
                </View>

                {/* Saved Payment Methods */}
                <Text style={[styles.sectionTitle, { marginTop: theme.spacing.m }]}>MÉTODOS GUARDADOS</Text>

                {methods.map((method) => {
                    let iconName: any = 'credit-card';
                    let displayName = `${method.brand} •••• ${method.last4}`;

                    if (method.type === 'mbway') {
                        iconName = 'cellphone';
                        displayName = `MB WAY (${method.phoneNumber})`;
                    } else if (method.type === 'applepay') {
                        iconName = 'apple';
                        displayName = 'Apple Pay';
                    } else if (method.type === 'cash') {
                        iconName = 'cash';
                        displayName = 'Dinheiro / Pagamento ao Motorista';
                    }

                    return (
                        <TouchableOpacity
                            key={method.id}
                            style={[styles.card, method.isDefault && styles.defaultCardBorder]}
                            onPress={() => handleSetDefault(method.id)}
                            activeOpacity={0.7}
                        >
                            <View style={styles.cardInfo}>
                                <View style={styles.iconContainer}>
                                    <MaterialCommunityIcons name={iconName} size={28} color={theme.colors.text} />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.brandText}>{displayName}</Text>
                                    {method.isDefault ? (
                                        <Text style={styles.defaultBadge}>Predefinido</Text>
                                    ) : (
                                        <Text style={styles.tapToDefault}>Toque para predefinir</Text>
                                    )}
                                </View>
                            </View>

                            <View style={styles.cardActions}>
                                {method.isDefault ? (
                                    <Ionicons name="checkmark-circle" size={22} color={theme.colors.success} />
                                ) : (
                                    <TouchableOpacity
                                        onPress={() => handleDeleteMethod(method.id)}
                                        style={styles.deleteBtn}
                                    >
                                        <Ionicons name="trash-outline" size={18} color={theme.colors.subtext} />
                                    </TouchableOpacity>
                                )}
                            </View>
                        </TouchableOpacity>
                    );
                })}

                <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => setIsAddModalVisible(true)}
                    activeOpacity={0.8}
                >
                    <Ionicons name="add-circle" size={24} color={theme.colors.primary} />
                    <Text style={styles.addButtonText}>Adicionar Novo Cartão</Text>
                </TouchableOpacity>
            </ScrollView>

            {/* Add Card Modal */}
            <Modal visible={isAddModalVisible} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Adicionar Cartão</Text>
                            <TouchableOpacity onPress={() => setIsAddModalVisible(false)}>
                                <Ionicons name="close" size={24} color={theme.colors.text} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            <View style={styles.formGroup}>
                                <Text style={styles.formLabel}>Número do Cartão</Text>
                                <TextInput
                                    style={styles.formInput}
                                    placeholder="4000 1234 5678 9010"
                                    value={cardNumber}
                                    onChangeText={setCardNumber}
                                    keyboardType="numeric"
                                    maxLength={19}
                                />
                            </View>

                            <View style={styles.formGroup}>
                                <Text style={styles.formLabel}>Nome do Titular</Text>
                                <TextInput
                                    style={styles.formInput}
                                    placeholder="Como no cartão"
                                    value={cardHolder}
                                    onChangeText={setCardHolder}
                                    autoCapitalize="characters"
                                />
                            </View>

                            <View style={styles.formRow}>
                                <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                                    <Text style={styles.formLabel}>Validade (MM/AA)</Text>
                                    <TextInput
                                        style={styles.formInput}
                                        placeholder="12/28"
                                        value={cardExpiry}
                                        onChangeText={setCardExpiry}
                                        maxLength={5}
                                    />
                                </View>
                                <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
                                    <Text style={styles.formLabel}>CVV</Text>
                                    <TextInput
                                        style={styles.formInput}
                                        placeholder="123"
                                        value={cardCvv}
                                        onChangeText={setCardCvv}
                                        keyboardType="numeric"
                                        maxLength={4}
                                        secureTextEntry
                                    />
                                </View>
                            </View>

                            <TouchableOpacity style={styles.saveCardBtn} onPress={handleAddCard}>
                                <Text style={styles.saveCardBtnText}>Guardar Cartão</Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </View>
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
    content: {
        flex: 1,
        padding: theme.spacing.m,
    },
    promoSection: {
        marginBottom: theme.spacing.m,
    },
    sectionTitle: {
        fontSize: 11,
        fontWeight: '700',
        color: theme.colors.subtext,
        letterSpacing: 0.8,
        marginBottom: theme.spacing.s,
    },
    couponInputRow: {
        flexDirection: 'row',
        gap: 8,
    },
    couponInput: {
        flex: 1,
        height: 48,
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.m,
        paddingHorizontal: theme.spacing.m,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        fontSize: 14,
        fontWeight: '600',
    },
    applyCouponBtn: {
        backgroundColor: theme.colors.primary,
        paddingHorizontal: theme.spacing.l,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: theme.borderRadius.m,
    },
    applyCouponBtnText: {
        color: '#FFF',
        fontSize: 14,
        fontWeight: '700',
    },
    activeCouponCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#F0FFF4',
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
        borderWidth: 1,
        borderColor: '#C6F6D5',
    },
    couponLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    activeCouponCode: {
        fontSize: 15,
        fontWeight: '800',
        color: theme.colors.success,
    },
    activeCouponDesc: {
        fontSize: 12,
        color: theme.colors.subtext,
        marginTop: 2,
    },
    removeCouponBtn: {
        padding: 4,
    },
    promoHintBox: {
        flexDirection: 'row',
        backgroundColor: '#FFFBEB',
        padding: 10,
        borderRadius: theme.borderRadius.m,
        borderWidth: 1,
        borderColor: '#FDE68A',
        alignItems: 'center',
        marginBottom: theme.spacing.m,
        gap: 8,
    },
    promoHintText: {
        fontSize: 12,
        color: '#92400E',
        flex: 1,
    },
    card: {
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.m,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: theme.spacing.m,
        borderWidth: 1,
        borderColor: '#F0F0F0',
        ...theme.shadows.default,
    },
    defaultCardBorder: {
        borderColor: theme.colors.primary,
        borderWidth: 1.5,
    },
    cardInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconContainer: {
        width: 44,
        alignItems: 'center',
        marginRight: theme.spacing.m,
    },
    brandText: {
        fontSize: 15,
        fontWeight: '700',
        color: theme.colors.text,
    },
    defaultBadge: {
        fontSize: 11,
        color: theme.colors.success,
        fontWeight: '700',
        marginTop: 2,
    },
    tapToDefault: {
        fontSize: 11,
        color: theme.colors.subtext,
        marginTop: 2,
    },
    cardActions: {
        paddingLeft: theme.spacing.s,
    },
    deleteBtn: {
        padding: 6,
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F0F8FF',
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.l,
        borderWidth: 1,
        borderColor: '#D0E6FF',
        marginTop: theme.spacing.s,
        marginBottom: theme.spacing.xl,
        gap: 8,
    },
    addButtonText: {
        fontSize: 15,
        color: theme.colors.primary,
        fontWeight: '700',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: theme.colors.card,
        borderTopLeftRadius: theme.borderRadius.xl,
        borderTopRightRadius: theme.borderRadius.xl,
        padding: theme.spacing.l,
        maxHeight: '85%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.l,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.text,
    },
    formGroup: {
        marginBottom: theme.spacing.m,
    },
    formRow: {
        flexDirection: 'row',
    },
    formLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: theme.colors.subtext,
        marginBottom: 6,
    },
    formInput: {
        height: 48,
        backgroundColor: '#F8F9FA',
        borderRadius: theme.borderRadius.m,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        paddingHorizontal: theme.spacing.m,
        fontSize: 15,
        color: theme.colors.text,
    },
    saveCardBtn: {
        backgroundColor: theme.colors.primary,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.l,
        alignItems: 'center',
        marginTop: theme.spacing.m,
        marginBottom: theme.spacing.l,
    },
    saveCardBtnText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '700',
    },
});
