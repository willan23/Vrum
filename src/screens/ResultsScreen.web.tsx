import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Linking } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../utils/theme';
import { GoogleMap, LoadScript, DirectionsRenderer } from '@react-google-maps/api';
import { rideService } from '../services/RideService';
import { RideEstimate } from '../types';
import { storageService, PromoCoupon } from '../services/StorageService';

const LIBRARIES: any[] = ['places'];

type ResultsScreenRouteProp = RouteProp<RootStackParamList, 'Results'>;
type ResultsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Results'>;

const containerStyle = {
    width: '100%',
    height: '100%',
};

export const ResultsScreen = () => {
    const route = useRoute<ResultsScreenRouteProp>();
    const navigation = useNavigation<ResultsScreenNavigationProp>();
    const { origin, destination } = route.params;

    const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null);
    const [distanceStr, setDistanceStr] = useState<string>('');
    const [durationStr, setDurationStr] = useState<string>('');
    const [estimates, setEstimates] = useState<RideEstimate[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'green' | 'accessible' | 'scooter'>('all');
    const [sortBy, setSortBy] = useState<'price' | 'time'>('price');
    const [activeCoupon, setActiveCoupon] = useState<PromoCoupon | null>(null);
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || '';

    useEffect(() => {
        loadData();
    }, [origin, destination]);

    const loadData = async () => {
        setLoading(true);
        try {
            await storageService.saveRecentSearch(origin, destination);
            const coupon = await storageService.getActiveCoupon();
            setActiveCoupon(coupon);

            const data = await rideService.getEstimates(origin, destination);
            setEstimates(data);

            if (data.length > 0) {
                setDistanceStr(`${Math.round(data[0].durationMinutes * 0.6 * 10) / 10} km`);
                setDurationStr(`${data[0].durationMinutes} min`);
            }
        } catch (e) {
            console.error('Failed to load estimates on web:', e);
        } finally {
            setLoading(false);
        }

        if (typeof window !== 'undefined' && window.google && window.google.maps) {
            fetchDirections();
        }
    };

    const fetchDirections = () => {
        if (typeof window !== 'undefined' && window.google && window.google.maps) {
            const directionsService = new google.maps.DirectionsService();
            directionsService.route(
                {
                    origin: { lat: origin.latitude, lng: origin.longitude },
                    destination: { lat: destination.latitude, lng: destination.longitude },
                    travelMode: google.maps.TravelMode.DRIVING,
                },
                (result, status) => {
                    if (status === google.maps.DirectionsStatus.OK && result) {
                        setDirections(result);
                        const leg = result.routes[0]?.legs[0];
                        if (leg) {
                            if (leg.distance?.text) setDistanceStr(leg.distance.text);
                            if (leg.duration?.text) setDurationStr(leg.duration.text);
                        }
                    }
                }
            );
        }
    };

    const filteredEstimates = estimates.filter((item) => {
        if (filter === 'all') return true;
        if (filter === 'green')
            return (
                item.category === 'Green' ||
                item.category === 'Electric' ||
                item.co2Token < 50 ||
                item.category === 'Scooter'
            );
        if (filter === 'accessible') return item.category === 'Accessible';
        if (filter === 'scooter') return item.category === 'Scooter';
        return true;
    });

    const sortedEstimates = [...filteredEstimates].sort((a, b) => {
        if (sortBy === 'price') return a.price - b.price;
        return a.etaMinutes + a.durationMinutes - (b.etaMinutes + b.durationMinutes);
    });

    const handleOpenApp = async (ride: RideEstimate) => {
        let finalPrice = ride.price;
        let discount = 0;
        if (activeCoupon) {
            if (activeCoupon.discountType === 'percentage') {
                discount = (ride.price * activeCoupon.discountValue) / 100;
            } else {
                discount = Math.min(ride.price - 1.5, activeCoupon.discountValue);
            }
            finalPrice = Math.max(1.5, ride.price - discount);
        }

        // Save trip to history
        await storageService.addTrip({
            origin,
            destination,
            provider: ride.provider,
            category: ride.category,
            price: Math.round(finalPrice * 100) / 100,
            originalPrice: discount > 0 ? ride.price : undefined,
            discount: discount > 0 ? Math.round(discount * 100) / 100 : undefined,
            distanceKm: Math.round(ride.durationMinutes * 0.6 * 10) / 10 || 5.0,
            durationMinutes: ride.durationMinutes,
            co2Token: ride.co2Token,
            status: 'Concluído',
        });

        setToastMessage(`Viagem registada no Histórico! A abrir ${ride.provider}...`);
        setTimeout(() => setToastMessage(null), 4000);

        const originAddr = encodeURIComponent(origin.address || 'Origem');
        const destAddr = encodeURIComponent(destination.address || 'Destino');

        if (ride.provider === 'Uber') {
            const uberWebUrl = `https://m.uber.com/ul/?action=setPickup&pickup[latitude]=${origin.latitude}&pickup[longitude]=${origin.longitude}&pickup[nickname]=${originAddr}&dropoff[latitude]=${destination.latitude}&dropoff[longitude]=${destination.longitude}&dropoff[nickname]=${destAddr}`;
            if (typeof window !== 'undefined') {
                window.open(uberWebUrl, '_blank');
            }
        } else {
            const boltWebUrl = `https://bolt.eu/ride/?pickup_lat=${origin.latitude}&pickup_lng=${origin.longitude}&destination_lat=${destination.latitude}&destination_lng=${destination.longitude}`;
            if (typeof window !== 'undefined') {
                window.open(boltWebUrl, '_blank');
            }
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
                </TouchableOpacity>
                <View style={styles.headerInfo}>
                    <Text style={styles.headerTitle}>Comparar Boleias</Text>
                    {distanceStr ? (
                        <Text style={styles.headerSubtitle}>
                            {distanceStr} • {durationStr}
                        </Text>
                    ) : (
                        <Text style={styles.headerSubtitle}>A calcular rota...</Text>
                    )}
                </View>
            </View>

            {toastMessage && (
                <View style={styles.toast}>
                    <Ionicons name="checkmark-circle" size={20} color="#FFF" />
                    <Text style={styles.toastText}>{toastMessage}</Text>
                </View>
            )}

            {/* Map Overview */}
            <View style={styles.mapContainer}>
                <LoadScript
                    googleMapsApiKey={GOOGLE_API_KEY}
                    libraries={LIBRARIES}
                    loadingElement={<View style={styles.mapLoading}><Text>A carregar mapa...</Text></View>}
                    onLoad={() => fetchDirections()}
                >
                    <GoogleMap
                        mapContainerStyle={containerStyle}
                        center={{
                            lat: (origin.latitude + destination.latitude) / 2,
                            lng: (origin.longitude + destination.longitude) / 2,
                        }}
                        zoom={13}
                        options={{
                            disableDefaultUI: true,
                            zoomControl: true,
                        }}
                    >
                        {directions && (
                            <DirectionsRenderer
                                directions={directions}
                                options={{
                                    polylineOptions: {
                                        strokeColor: theme.colors.primary,
                                        strokeWeight: 5,
                                    },
                                    suppressMarkers: false,
                                }}
                            />
                        )}
                    </GoogleMap>
                </LoadScript>
            </View>

            {/* Ride Options Container */}
            <View style={styles.optionsContainer}>
                <View style={styles.controlsRow}>
                    <View style={styles.chipsRow}>
                        <TouchableOpacity
                            style={[styles.chip, filter === 'all' && styles.activeChip]}
                            onPress={() => setFilter('all')}
                        >
                            <Text style={[styles.chipText, filter === 'all' && styles.activeChipText]}>Todos</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.chip, filter === 'green' && styles.activeChip]}
                            onPress={() => setFilter('green')}
                        >
                            <Text style={[styles.chipText, filter === 'green' && styles.activeChipText]}>Green 🌱</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.chip, filter === 'accessible' && styles.activeChip]}
                            onPress={() => setFilter('accessible')}
                        >
                            <Text style={[styles.chipText, filter === 'accessible' && styles.activeChipText]}>Acessível ♿</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.chip, filter === 'scooter' && styles.activeChip]}
                            onPress={() => setFilter('scooter')}
                        >
                            <Text style={[styles.chipText, filter === 'scooter' && styles.activeChipText]}>Scooter 🛴</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.sortRow}>
                        <TouchableOpacity
                            style={[styles.sortButton, sortBy === 'price' && styles.activeSort]}
                            onPress={() => setSortBy('price')}
                        >
                            <Text style={[styles.sortText, sortBy === 'price' && styles.activeSortText]}>€ Menor Preço</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.sortButton, sortBy === 'time' && styles.activeSort]}
                            onPress={() => setSortBy('time')}
                        >
                            <Text style={[styles.sortText, sortBy === 'time' && styles.activeSortText]}>🕒 Mais Rápido</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {activeCoupon && (
                    <View style={styles.couponBanner}>
                        <Ionicons name="pricetag" size={16} color={theme.colors.primary} />
                        <Text style={styles.couponText}>
                            Cupão <Text style={{ fontWeight: 'bold' }}>{activeCoupon.code}</Text> aplicado ({activeCoupon.description})
                        </Text>
                    </View>
                )}

                <ScrollView style={styles.optionsList}>
                    {sortedEstimates.map((option) => {
                        const isGreen =
                            option.category === 'Green' ||
                            option.category === 'Electric' ||
                            option.co2Token < 50 ||
                            option.category === 'Scooter';

                        let finalPrice = option.price;
                        let discount = 0;
                        if (activeCoupon) {
                            if (activeCoupon.discountType === 'percentage') {
                                discount = (option.price * activeCoupon.discountValue) / 100;
                            } else {
                                discount = Math.min(option.price - 1.5, activeCoupon.discountValue);
                            }
                            finalPrice = Math.max(1.5, option.price - discount);
                        }

                        return (
                            <TouchableOpacity
                                key={option.id}
                                style={[styles.optionCard, isGreen && styles.greenOptionCard]}
                                onPress={() => handleOpenApp(option)}
                            >
                                <View style={styles.optionHeader}>
                                    <View
                                        style={[
                                            styles.serviceBadge,
                                            { backgroundColor: option.provider === 'Uber' ? '#000' : '#34D186' },
                                        ]}
                                    >
                                        <Text style={styles.serviceName}>
                                            {option.provider} {option.category}
                                        </Text>
                                    </View>
                                    <View style={styles.optionDetails}>
                                        {discount > 0 ? (
                                            <View style={{ alignItems: 'flex-end' }}>
                                                <Text style={styles.oldPrice}>{option.price.toFixed(2)}€</Text>
                                                <Text style={styles.discountPrice}>{finalPrice.toFixed(2)}€</Text>
                                            </View>
                                        ) : (
                                            <Text style={styles.optionPrice}>{finalPrice.toFixed(2)}€</Text>
                                        )}
                                        <Text style={styles.optionTime}>
                                            {option.etaMinutes} min espera • {option.durationMinutes} min viagem
                                        </Text>
                                    </View>
                                </View>
                                <View style={styles.optionFooter}>
                                    {option.co2Token === 0 ? (
                                        <Text style={styles.ecoTag}>🌱 0g CO₂ (Zero Emissões)</Text>
                                    ) : (
                                        <Text style={styles.co2Tag}>🌍 ~{option.co2Token}g CO₂</Text>
                                    )}
                                    {option.surgeMultiplier && option.surgeMultiplier > 1 && (
                                        <Text style={styles.surgeTag}>⚡ {option.surgeMultiplier.toFixed(1)}x tarifa dinâmica</Text>
                                    )}
                                    <Ionicons
                                        name="arrow-forward-circle"
                                        size={22}
                                        color={theme.colors.primary}
                                        style={styles.chevron}
                                    />
                                </View>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            </View>
        </SafeAreaView>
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
        backgroundColor: theme.colors.card,
        ...theme.shadows.default,
        zIndex: 10,
    },
    backButton: {
        padding: theme.spacing.s,
        marginRight: theme.spacing.m,
    },
    headerInfo: {
        flex: 1,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.text,
    },
    headerSubtitle: {
        fontSize: 13,
        color: theme.colors.subtext,
        marginTop: 2,
    },
    toast: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.success,
        paddingHorizontal: theme.spacing.m,
        paddingVertical: 10,
        gap: 8,
        zIndex: 20,
    },
    toastText: {
        color: '#FFF',
        fontSize: 13,
        fontWeight: '600',
    },
    mapContainer: {
        height: '35%',
        minHeight: 220,
        backgroundColor: '#E0E0E0',
    },
    mapLoading: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    optionsContainer: {
        flex: 1,
        backgroundColor: theme.colors.card,
        borderTopLeftRadius: theme.borderRadius.xl,
        borderTopRightRadius: theme.borderRadius.xl,
        padding: theme.spacing.m,
        marginTop: -15,
        ...theme.shadows.default,
    },
    controlsRow: {
        marginBottom: theme.spacing.m,
        gap: 10,
    },
    chipsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    chip: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        backgroundColor: theme.colors.background,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    activeChip: {
        backgroundColor: theme.colors.text,
        borderColor: theme.colors.text,
    },
    chipText: {
        fontSize: 12,
        fontWeight: '600',
        color: theme.colors.text,
    },
    activeChipText: {
        color: '#FFF',
    },
    sortRow: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 8,
    },
    sortButton: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 12,
        backgroundColor: theme.colors.background,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    activeSort: {
        borderColor: theme.colors.primary,
        backgroundColor: '#F0F8FF',
    },
    sortText: {
        fontSize: 12,
        color: theme.colors.subtext,
        fontWeight: '500',
    },
    activeSortText: {
        color: theme.colors.primary,
        fontWeight: '700',
    },
    couponBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#EBF5FF',
        paddingHorizontal: theme.spacing.m,
        paddingVertical: 8,
        borderRadius: theme.borderRadius.m,
        marginBottom: theme.spacing.m,
        gap: 8,
    },
    couponText: {
        fontSize: 12,
        color: theme.colors.primary,
    },
    optionsList: {
        flex: 1,
    },
    optionCard: {
        backgroundColor: theme.colors.background,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.m,
        marginBottom: theme.spacing.m,
        borderWidth: 1,
        borderColor: '#F0F0F0',
        ...theme.shadows.default,
    },
    greenOptionCard: {
        borderColor: theme.colors.success,
        borderWidth: 1.5,
        backgroundColor: '#FCFFFC',
    },
    optionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.s,
    },
    serviceBadge: {
        paddingHorizontal: theme.spacing.m,
        paddingVertical: 6,
        borderRadius: theme.borderRadius.m,
    },
    serviceName: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700',
    },
    optionDetails: {
        alignItems: 'flex-end',
    },
    optionPrice: {
        fontSize: 20,
        fontWeight: '800',
        color: theme.colors.text,
    },
    oldPrice: {
        fontSize: 12,
        color: theme.colors.subtext,
        textDecorationLine: 'line-through',
    },
    discountPrice: {
        fontSize: 20,
        fontWeight: '800',
        color: theme.colors.success,
    },
    optionTime: {
        fontSize: 12,
        color: theme.colors.subtext,
        marginTop: 2,
    },
    optionFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: theme.spacing.xs,
        paddingTop: theme.spacing.xs,
        borderTopWidth: 1,
        borderTopColor: '#F5F5F5',
    },
    ecoTag: {
        fontSize: 11,
        color: theme.colors.success,
        fontWeight: '600',
    },
    co2Tag: {
        fontSize: 11,
        color: theme.colors.subtext,
    },
    surgeTag: {
        fontSize: 11,
        color: '#FF6B6B',
        fontWeight: '600',
        marginLeft: 10,
    },
    chevron: {
        marginLeft: 'auto',
    },
});
