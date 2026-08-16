import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, Alert, Platform } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Location, RideEstimate } from '../types';
import { theme } from '../utils/theme';
import { Ionicons } from '@expo/vector-icons';
import { storageService, PromoCoupon } from '../services/StorageService';

interface RideCardProps {
    ride: RideEstimate;
    index: number;
    origin?: Location;
    destination?: Location;
    coupon?: PromoCoupon | null;
    onBooked?: () => void;
}

export const RideCard = ({ ride, index, origin, destination, coupon, onBooked }: RideCardProps) => {
    const isGreen =
        ride.category === 'Green' ||
        ride.category === 'Electric' ||
        ride.co2Token < 50 ||
        ride.category === 'Scooter';
    const hasSurge = ride.surgeMultiplier && ride.surgeMultiplier > 1;

    // Calculate discounted price if coupon is active
    let finalPrice = ride.price;
    let discountAmount = 0;
    if (coupon) {
        if (coupon.discountType === 'percentage') {
            discountAmount = (ride.price * coupon.discountValue) / 100;
        } else if (coupon.discountType === 'fixed') {
            discountAmount = Math.min(ride.price - 1.5, coupon.discountValue);
        }
        finalPrice = Math.max(1.5, ride.price - discountAmount);
    }

    const handlePress = async () => {
        // 1. Record trip in history
        if (origin && destination) {
            await storageService.addTrip({
                origin,
                destination,
                provider: ride.provider,
                category: ride.category,
                price: Math.round(finalPrice * 100) / 100,
                originalPrice: discountAmount > 0 ? ride.price : undefined,
                discount: discountAmount > 0 ? Math.round(discountAmount * 100) / 100 : undefined,
                distanceKm: Math.round((ride.durationMinutes * 0.6) * 10) / 10 || 5.0,
                durationMinutes: ride.durationMinutes,
                co2Token: ride.co2Token,
                status: 'Concluído',
            });
            onBooked?.();
        }

        // 2. Open Deep Link with fallback
        try {
            const canOpen = await Linking.canOpenURL(ride.deepLink);

            if (canOpen) {
                await Linking.openURL(ride.deepLink);
            } else {
                const storeUrl =
                    ride.provider === 'Uber'
                        ? Platform.OS === 'ios'
                            ? 'https://apps.apple.com/app/uber/id364892925'
                            : 'https://play.google.com/store/apps/details?id=com.ubercab'
                        : Platform.OS === 'ios'
                        ? 'https://apps.apple.com/app/bolt-fast-affordable-rides/id675033630'
                        : 'https://play.google.com/store/apps/details?id=ee.mtakso.client';

                Alert.alert(
                    `${ride.provider} selecionado!`,
                    `A tua viagem foi registada no Vrum. Desejas abrir a app oficial da ${ride.provider} na loja para confirmar o pedido?`,
                    [
                        { text: 'Concluir', style: 'cancel' },
                        { text: 'Ir para a Loja', onPress: () => Linking.openURL(storeUrl) },
                    ]
                );
            }
        } catch (error) {
            console.log('Deep link error:', error);
            Alert.alert(
                'Viagem Selecionada',
                `A tua escolha (${ride.provider} ${ride.category} por ${finalPrice.toFixed(2)}€) foi guardada no teu Histórico!`
            );
        }
    };

    return (
        <Animated.View entering={FadeInDown.delay(index * 60).springify()}>
            <TouchableOpacity
                style={[styles.card, isGreen && styles.greenCard]}
                onPress={handlePress}
                activeOpacity={0.7}
            >
                <View style={styles.providerInfo}>
                    <View
                        style={[
                            styles.logoPlaceholder,
                            {
                                backgroundColor:
                                    ride.provider === 'Uber' ? theme.colors.uber : theme.colors.bolt,
                            },
                        ]}
                    >
                        <Text style={styles.logoText}>{ride.provider[0]}</Text>
                    </View>
                    <View style={styles.infoContainer}>
                        <View style={styles.nameRow}>
                            <Text style={styles.providerName}>
                                {ride.provider} {ride.category}
                            </Text>
                            {hasSurge && (
                                <View style={styles.surgeBadge}>
                                    <Ionicons name="trending-up" size={10} color="#FF6B6B" />
                                    <Text style={styles.surgeText}>{ride.surgeMultiplier?.toFixed(1)}x</Text>
                                </View>
                            )}
                        </View>
                        <Text style={styles.eta}>
                            {ride.etaMinutes} min espera • {ride.durationMinutes} min viagem
                        </Text>
                        <View style={styles.metricsRow}>
                            {ride.co2Token === 0 ? (
                                <Text style={styles.zeroCo2}>🌱 0g CO₂ (100% Limpo)</Text>
                            ) : (
                                <Text style={styles.co2}>🌍 ~{ride.co2Token}g CO₂</Text>
                            )}
                        </View>
                    </View>
                </View>

                <View style={styles.priceInfo}>
                    {discountAmount > 0 ? (
                        <View style={{ alignItems: 'flex-end' }}>
                            <Text style={styles.oldPrice}>{ride.price.toFixed(2)}€</Text>
                            <Text style={styles.discountPrice}>{finalPrice.toFixed(2)}€</Text>
                        </View>
                    ) : (
                        <Text style={styles.price}>{finalPrice.toFixed(2)}€</Text>
                    )}
                    <Text style={styles.estimateLabel}>estimado</Text>
                    {isGreen && (
                        <View style={styles.greenBadge}>
                            <Ionicons name="leaf" size={10} color="white" />
                            <Text style={styles.greenText}>Eco</Text>
                        </View>
                    )}
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.m,
        marginBottom: theme.spacing.m,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        ...theme.shadows.default,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    greenCard: {
        borderWidth: 1.5,
        borderColor: theme.colors.success,
        backgroundColor: '#FCFFFC',
    },
    providerInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    logoPlaceholder: {
        width: 44,
        height: 44,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: theme.spacing.m,
    },
    logoText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 20,
    },
    infoContainer: {
        flex: 1,
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    providerName: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.text,
    },
    surgeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFE5E5',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 8,
        gap: 2,
    },
    surgeText: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#FF6B6B',
    },
    eta: {
        fontSize: 12,
        color: theme.colors.subtext,
        marginTop: 2,
    },
    metricsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 2,
    },
    co2: {
        fontSize: 11,
        color: theme.colors.subtext,
    },
    zeroCo2: {
        fontSize: 11,
        color: theme.colors.success,
        fontWeight: '600',
    },
    priceInfo: {
        alignItems: 'flex-end',
        marginLeft: theme.spacing.s,
    },
    price: {
        fontSize: 19,
        fontWeight: '800',
        color: theme.colors.text,
    },
    oldPrice: {
        fontSize: 12,
        color: theme.colors.subtext,
        textDecorationLine: 'line-through',
    },
    discountPrice: {
        fontSize: 19,
        fontWeight: '800',
        color: theme.colors.success,
    },
    estimateLabel: {
        fontSize: 10,
        color: theme.colors.subtext,
        fontStyle: 'italic',
    },
    greenBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.success,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 10,
        marginTop: 4,
    },
    greenText: {
        color: 'white',
        fontSize: 10,
        fontWeight: 'bold',
        marginLeft: 2,
    },
});
