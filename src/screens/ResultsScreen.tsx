import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    SafeAreaView,
    TouchableOpacity,
    LayoutAnimation,
    Platform,
    UIManager,
    Alert
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/AppNavigator';
import { rideService } from '../services/RideService';
import { RideEstimate } from '../types';
import { RideCard } from '../components/RideCard';
import { theme } from '../utils/theme';
import { Ionicons } from '@expo/vector-icons';
import { SkeletonRideCard } from '../components/SkeletonRideCard';
import { storageService, PromoCoupon } from '../services/StorageService';

if (Platform.OS === 'android') {
    if (UIManager.setLayoutAnimationEnabledExperimental) {
        UIManager.setLayoutAnimationEnabledExperimental(true);
    }
}

type ResultsScreenRouteProp = RouteProp<RootStackParamList, 'Results'>;

export const ResultsScreen = () => {
    const route = useRoute<ResultsScreenRouteProp>();
    const navigation = useNavigation();
    const { origin, destination } = route.params;

    const [estimates, setEstimates] = useState<RideEstimate[]>([]);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState<'price' | 'time'>('price');
    const [filter, setFilter] = useState<'all' | 'green' | 'accessible' | 'scooter'>('all');
    const [activeCoupon, setActiveCoupon] = useState<PromoCoupon | null>(null);
    const [bookingNotice, setBookingNotice] = useState<string | null>(null);

    useEffect(() => {
        loadEstimates();
        loadCoupon();
    }, [origin, destination]);

    const loadCoupon = async () => {
        const coupon = await storageService.getActiveCoupon();
        setActiveCoupon(coupon);
    };

    const loadEstimates = async () => {
        setLoading(true);
        try {
            // Save search to recent searches
            await storageService.saveRecentSearch(origin, destination);
            const data = await rideService.getEstimates(origin, destination);
            setEstimates(data);
        } catch (error) {
            console.error('Error loading estimates:', error);
            Alert.alert('Erro ao carregar opções', 'Não foi possível obter os preços. Tente novamente.');
        } finally {
            setLoading(false);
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

    const handleFilterChange = (val: typeof filter) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setFilter(val);
    };

    const handleSortChange = (val: typeof sortBy) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setSortBy(val);
    };

    const handleRideBooked = () => {
        setBookingNotice('Viagem registada com sucesso no teu histórico!');
        setTimeout(() => setBookingNotice(null), 4000);
    };

    const FilterChip = ({
        label,
        value,
        current,
    }: {
        label: string;
        value: typeof filter;
        current: typeof filter;
    }) => (
        <TouchableOpacity
            style={[styles.chip, current === value && styles.activeChip]}
            onPress={() => handleFilterChange(value)}
            activeOpacity={0.8}
        >
            <Text style={[styles.chipText, current === value && styles.activeChipText]}>{label}</Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
                </TouchableOpacity>
                <View style={styles.headerInfo}>
                    <Text style={styles.headerTitle}>Comparar Boleias</Text>
                    <Text style={styles.headerSubtitle} numberOfLines={1}>
                        {destination.address || 'Destino'}
                    </Text>
                </View>
            </View>

            {/* Booking Toast */}
            {bookingNotice && (
                <View style={styles.toast}>
                    <Ionicons name="checkmark-circle" size={20} color="#FFF" />
                    <Text style={styles.toastText}>{bookingNotice}</Text>
                </View>
            )}

            {/* Active Coupon Banner */}
            {activeCoupon && (
                <View style={styles.couponBanner}>
                    <Ionicons name="pricetag" size={16} color={theme.colors.primary} />
                    <Text style={styles.couponText}>
                        Cupão <Text style={{ fontWeight: 'bold' }}>{activeCoupon.code}</Text> aplicado:{' '}
                        {activeCoupon.description}
                    </Text>
                </View>
            )}

            {/* Controls / Filter & Sort */}
            <View style={styles.controls}>
                <View style={styles.chipsRow}>
                    <FilterChip label="Todos" value="all" current={filter} />
                    <FilterChip label="Green 🌱" value="green" current={filter} />
                    <FilterChip label="Acessível ♿" value="accessible" current={filter} />
                    <FilterChip label="Scooter 🛴" value="scooter" current={filter} />
                </View>

                <View style={styles.sortRow}>
                    <Text style={styles.sortLabel}>Ordenar por:</Text>
                    <TouchableOpacity
                        style={[styles.sortButton, sortBy === 'price' && styles.activeSort]}
                        onPress={() => handleSortChange('price')}
                    >
                        <Text style={[styles.sortText, sortBy === 'price' && styles.activeSortText]}>€ Mais Barato</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.sortButton, sortBy === 'time' && styles.activeSort]}
                        onPress={() => handleSortChange('time')}
                    >
                        <Text style={[styles.sortText, sortBy === 'time' && styles.activeSortText]}>🕒 Mais Rápido</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Results List */}
            {loading ? (
                <View style={styles.listContent}>
                    {[1, 2, 3, 4, 5].map((i) => (
                        <SkeletonRideCard key={i} />
                    ))}
                    <Text style={styles.loadingText}>A calcular os melhores preços em tempo real...</Text>
                </View>
            ) : (
                <FlatList
                    data={sortedEstimates}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item, index }) => (
                        <RideCard
                            ride={item}
                            index={index}
                            origin={origin}
                            destination={destination}
                            coupon={activeCoupon}
                            onBooked={handleRideBooked}
                        />
                    )}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Ionicons name="car-outline" size={48} color={theme.colors.subtext} />
                            <Text style={styles.emptyTitle}>Nenhuma opção disponível</Text>
                            <Text style={styles.emptySubtitle}>Tente alterar os filtros selecionados.</Text>
                        </View>
                    }
                />
            )}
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
    headerInfo: {
        flex: 1,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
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
    },
    toastText: {
        color: '#FFF',
        fontSize: 13,
        fontWeight: '600',
        flex: 1,
    },
    couponBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#EBF5FF',
        paddingHorizontal: theme.spacing.m,
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#CCE5FF',
        gap: 8,
    },
    couponText: {
        fontSize: 12,
        color: theme.colors.primary,
        flex: 1,
    },
    controls: {
        padding: theme.spacing.m,
        paddingBottom: theme.spacing.s,
    },
    chipsRow: {
        flexDirection: 'row',
        marginBottom: theme.spacing.m,
        flexWrap: 'wrap',
        gap: 8,
    },
    chip: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: theme.colors.card,
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    activeChip: {
        backgroundColor: theme.colors.text,
        borderColor: theme.colors.text,
    },
    chipText: {
        fontSize: 13,
        color: theme.colors.text,
        fontWeight: '600',
    },
    activeChipText: {
        color: '#FFF',
    },
    sortRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: 8,
    },
    sortLabel: {
        fontSize: 12,
        color: theme.colors.subtext,
        marginRight: 4,
    },
    sortButton: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 14,
        backgroundColor: theme.colors.card,
        borderWidth: 1,
        borderColor: '#E0E0E0',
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
    listContent: {
        paddingHorizontal: theme.spacing.m,
        paddingBottom: theme.spacing.xl,
    },
    loadingText: {
        marginTop: theme.spacing.m,
        color: theme.colors.subtext,
        textAlign: 'center',
        fontSize: 14,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: theme.spacing.xl,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.text,
        marginTop: theme.spacing.m,
    },
    emptySubtitle: {
        fontSize: 13,
        color: theme.colors.subtext,
        marginTop: 4,
    },
});
