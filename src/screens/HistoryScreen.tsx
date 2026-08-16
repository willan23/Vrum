import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Platform,
    Modal,
    Alert
} from 'react-native';
import { theme } from '../utils/theme';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { storageService, StoredTrip } from '../services/StorageService';

type HistoryScreenNavigationProp = StackNavigationProp<RootStackParamList, 'History'>;

export const HistoryScreen = () => {
    const navigation = useNavigation<HistoryScreenNavigationProp>();
    const [trips, setTrips] = useState<StoredTrip[]>([]);
    const [selectedTrip, setSelectedTrip] = useState<StoredTrip | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadHistory();
    }, []);

    const loadHistory = async () => {
        setLoading(true);
        const data = await storageService.getTripHistory();
        setTrips(data);
        setLoading(false);
    };

    const handleClearHistory = () => {
        Alert.alert(
            'Limpar Histórico',
            'Tens a certeza que desejas apagar todas as viagens do histórico?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Apagar',
                    style: 'destructive',
                    onPress: async () => {
                        await storageService.clearTripHistory();
                        setTrips([]);
                    },
                },
            ]
        );
    };

    const handleRepeatTrip = (trip: StoredTrip) => {
        setSelectedTrip(null);
        navigation.navigate('Results', {
            origin: trip.origin,
            destination: trip.destination,
        });
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Minhas Viagens</Text>
                {trips.length > 0 && (
                    <TouchableOpacity onPress={handleClearHistory} style={styles.clearBtn}>
                        <Ionicons name="trash-outline" size={20} color={theme.colors.danger} />
                    </TouchableOpacity>
                )}
            </View>

            {/* List */}
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {trips.length === 0 && !loading ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="car-sport-outline" size={60} color={theme.colors.subtext} />
                        <Text style={styles.emptyTitle}>Ainda não tens viagens registadas</Text>
                        <Text style={styles.emptySubtitle}>
                            Compara preços e escolhe a melhor boleia para começar a preencher o teu histórico!
                        </Text>
                        <TouchableOpacity
                            style={styles.newSearchButton}
                            onPress={() => navigation.navigate('RouteInput')}
                        >
                            <Text style={styles.newSearchButtonText}>Pesquisar Boleias</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    trips.map((trip) => {
                        const isGreen =
                            trip.category === 'Green' ||
                            trip.category === 'Electric' ||
                            trip.co2Token < 50 ||
                            trip.category === 'Scooter';

                        return (
                            <TouchableOpacity
                                key={trip.id}
                                style={[styles.rideCard, isGreen && styles.greenRideCard]}
                                onPress={() => setSelectedTrip(trip)}
                                activeOpacity={0.7}
                            >
                                <View style={styles.rideHeader}>
                                    <View style={styles.providerBadge}>
                                        <View
                                            style={[
                                                styles.miniLogo,
                                                {
                                                    backgroundColor:
                                                        trip.provider === 'Uber'
                                                            ? theme.colors.uber
                                                            : theme.colors.bolt,
                                                },
                                            ]}
                                        >
                                            <Text style={styles.miniLogoText}>{trip.provider[0]}</Text>
                                        </View>
                                        <Text style={styles.providerName}>
                                            {trip.provider} {trip.category}
                                        </Text>
                                    </View>
                                    <Text
                                        style={[
                                            styles.statusText,
                                            trip.status === 'Cancelado' && { color: theme.colors.danger },
                                        ]}
                                    >
                                        {trip.status}
                                    </Text>
                                </View>

                                <View style={styles.dateContainer}>
                                    <Ionicons name="calendar-outline" size={13} color={theme.colors.subtext} />
                                    <Text style={styles.dateText}>{trip.date}</Text>
                                    <Text style={styles.dotSeparator}>•</Text>
                                    <Text style={styles.dateText}>{trip.distanceKm} km</Text>
                                </View>

                                {/* Route */}
                                <View style={styles.routeBox}>
                                    <View style={styles.routeRow}>
                                        <View style={[styles.routeDot, { backgroundColor: theme.colors.primary }]} />
                                        <Text style={styles.routeText} numberOfLines={1}>
                                            {trip.origin.address}
                                        </Text>
                                    </View>
                                    <View style={styles.routeLine} />
                                    <View style={styles.routeRow}>
                                        <View style={[styles.routeDot, { backgroundColor: theme.colors.danger }]} />
                                        <Text style={styles.routeText} numberOfLines={1}>
                                            {trip.destination.address}
                                        </Text>
                                    </View>
                                </View>

                                {/* Footer */}
                                <View style={styles.rideFooter}>
                                    <View>
                                        <Text style={styles.priceText}>{trip.price.toFixed(2)}€</Text>
                                        {trip.co2Token === 0 ? (
                                            <Text style={styles.ecoText}>🌱 0g CO₂ emitidos</Text>
                                        ) : (
                                            <Text style={styles.co2Text}>🌍 {trip.co2Token}g CO₂</Text>
                                        )}
                                    </View>
                                    <View style={styles.actionsRow}>
                                        <TouchableOpacity
                                            style={styles.detailsButton}
                                            onPress={() => setSelectedTrip(trip)}
                                        >
                                            <Text style={styles.detailsButtonText}>Recibo</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            style={styles.repeatButton}
                                            onPress={() => handleRepeatTrip(trip)}
                                        >
                                            <Ionicons name="refresh" size={14} color="#FFF" />
                                            <Text style={styles.repeatButtonText}>Repetir</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        );
                    })
                )}
            </ScrollView>

            {/* Receipt Modal */}
            <Modal visible={!!selectedTrip} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Recibo Detalhado</Text>
                            <TouchableOpacity onPress={() => setSelectedTrip(null)}>
                                <Ionicons name="close" size={24} color={theme.colors.text} />
                            </TouchableOpacity>
                        </View>

                        {selectedTrip && (
                            <ScrollView showsVerticalScrollIndicator={false}>
                                <View style={styles.receiptHeader}>
                                    <Text style={styles.receiptProvider}>
                                        {selectedTrip.provider} {selectedTrip.category}
                                    </Text>
                                    <Text style={styles.receiptDate}>{selectedTrip.date}</Text>
                                    <Text style={styles.receiptPrice}>{selectedTrip.price.toFixed(2)}€</Text>
                                </View>

                                <View style={styles.receiptSection}>
                                    <Text style={styles.receiptSectionTitle}>ITINERÁRIO</Text>
                                    <Text style={styles.receiptRouteLabel}>Origem:</Text>
                                    <Text style={styles.receiptRouteText}>{selectedTrip.origin.address}</Text>
                                    <Text style={[styles.receiptRouteLabel, { marginTop: 8 }]}>Destino:</Text>
                                    <Text style={styles.receiptRouteText}>{selectedTrip.destination.address}</Text>
                                </View>

                                <View style={styles.receiptSection}>
                                    <Text style={styles.receiptSectionTitle}>DISCRIMINAÇÃO DO VALOR</Text>
                                    <View style={styles.receiptRow}>
                                        <Text style={styles.receiptRowLabel}>Tarifa base:</Text>
                                        <Text style={styles.receiptRowValue}>2.50€</Text>
                                    </View>
                                    <View style={styles.receiptRow}>
                                        <Text style={styles.receiptRowLabel}>
                                            Distância ({selectedTrip.distanceKm} km):
                                        </Text>
                                        <Text style={styles.receiptRowValue}>
                                            {(selectedTrip.distanceKm * 0.85).toFixed(2)}€
                                        </Text>
                                    </View>
                                    <View style={styles.receiptRow}>
                                        <Text style={styles.receiptRowLabel}>
                                            Duração estimada ({selectedTrip.durationMinutes} min):
                                        </Text>
                                        <Text style={styles.receiptRowValue}>
                                            {(selectedTrip.durationMinutes * 0.2).toFixed(2)}€
                                        </Text>
                                    </View>
                                    <View style={styles.receiptRow}>
                                        <Text style={styles.receiptRowLabel}>Taxa de reserva:</Text>
                                        <Text style={styles.receiptRowValue}>0.50€</Text>
                                    </View>
                                    {selectedTrip.discount && (
                                        <View style={styles.receiptRow}>
                                            <Text style={[styles.receiptRowLabel, { color: theme.colors.success }]}>
                                                Desconto de Cupão:
                                            </Text>
                                            <Text style={[styles.receiptRowValue, { color: theme.colors.success }]}>
                                                -{selectedTrip.discount.toFixed(2)}€
                                            </Text>
                                        </View>
                                    )}
                                    <View style={styles.receiptDivider} />
                                    <View style={styles.receiptRow}>
                                        <Text style={[styles.receiptRowLabel, { fontWeight: '700' }]}>Total pago:</Text>
                                        <Text style={[styles.receiptRowValue, { fontWeight: '800', fontSize: 16 }]}>
                                            {selectedTrip.price.toFixed(2)}€
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.ecoBox}>
                                    <Ionicons name="leaf" size={20} color={theme.colors.success} />
                                    <Text style={styles.ecoBoxText}>
                                        Impacto Ambiental: {selectedTrip.co2Token}g CO₂ emitidos. Escolher opções Green ajuda a reduzir a pegada carbónica em Lisboa!
                                    </Text>
                                </View>

                                <TouchableOpacity
                                    style={styles.modalRepeatBtn}
                                    onPress={() => handleRepeatTrip(selectedTrip)}
                                >
                                    <Text style={styles.modalRepeatBtnText}>Repetir Esta Viagem</Text>
                                    <Ionicons name="arrow-forward" size={18} color="#FFF" />
                                </TouchableOpacity>
                            </ScrollView>
                        )}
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
        justifyContent: 'space-between',
        padding: theme.spacing.m,
        paddingTop: Platform.OS === 'ios' ? 50 : 35,
        backgroundColor: theme.colors.card,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
        ...theme.shadows.default,
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: theme.colors.text,
    },
    clearBtn: {
        padding: 4,
    },
    content: {
        flex: 1,
        padding: theme.spacing.m,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        paddingHorizontal: theme.spacing.l,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.text,
        marginTop: theme.spacing.m,
        textAlign: 'center',
    },
    emptySubtitle: {
        fontSize: 13,
        color: theme.colors.subtext,
        marginTop: 6,
        textAlign: 'center',
        lineHeight: 18,
    },
    newSearchButton: {
        marginTop: theme.spacing.l,
        backgroundColor: theme.colors.primary,
        paddingHorizontal: theme.spacing.l,
        paddingVertical: theme.spacing.m,
        borderRadius: theme.borderRadius.l,
    },
    newSearchButtonText: {
        color: '#FFF',
        fontSize: 15,
        fontWeight: '700',
    },
    rideCard: {
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.m,
        marginBottom: theme.spacing.m,
        borderWidth: 1,
        borderColor: '#F0F0F0',
        ...theme.shadows.default,
    },
    greenRideCard: {
        borderColor: theme.colors.success,
        backgroundColor: '#FCFFFC',
    },
    rideHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    providerBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    miniLogo: {
        width: 26,
        height: 26,
        borderRadius: 6,
        alignItems: 'center',
        justifyContent: 'center',
    },
    miniLogoText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 13,
    },
    providerName: {
        fontSize: 15,
        fontWeight: '700',
        color: theme.colors.text,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '700',
        color: theme.colors.success,
    },
    dateContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 6,
        marginBottom: theme.spacing.s,
    },
    dateText: {
        fontSize: 12,
        color: theme.colors.subtext,
        marginLeft: 4,
    },
    dotSeparator: {
        marginHorizontal: 6,
        color: theme.colors.subtext,
    },
    routeBox: {
        backgroundColor: '#FAFAFA',
        padding: 10,
        borderRadius: theme.borderRadius.m,
        marginVertical: 6,
    },
    routeRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    routeDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 8,
    },
    routeText: {
        fontSize: 13,
        color: theme.colors.text,
        fontWeight: '500',
        flex: 1,
    },
    routeLine: {
        width: 1.5,
        height: 10,
        backgroundColor: '#DDD',
        marginLeft: 3.5,
        marginVertical: 2,
    },
    rideFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: theme.spacing.s,
        paddingTop: theme.spacing.s,
        borderTopWidth: 1,
        borderTopColor: '#F5F5F5',
    },
    priceText: {
        fontSize: 18,
        fontWeight: '800',
        color: theme.colors.text,
    },
    ecoText: {
        fontSize: 10,
        color: theme.colors.success,
        fontWeight: '600',
    },
    co2Text: {
        fontSize: 10,
        color: theme.colors.subtext,
    },
    actionsRow: {
        flexDirection: 'row',
        gap: 8,
    },
    detailsButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        backgroundColor: '#F0F0F0',
    },
    detailsButtonText: {
        fontSize: 12,
        fontWeight: '600',
        color: theme.colors.text,
    },
    repeatButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        backgroundColor: theme.colors.primary,
        gap: 4,
    },
    repeatButtonText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#FFF',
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
        marginBottom: theme.spacing.m,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.text,
    },
    receiptHeader: {
        alignItems: 'center',
        paddingVertical: theme.spacing.m,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    receiptProvider: {
        fontSize: 20,
        fontWeight: '800',
        color: theme.colors.text,
    },
    receiptDate: {
        fontSize: 13,
        color: theme.colors.subtext,
        marginTop: 4,
    },
    receiptPrice: {
        fontSize: 28,
        fontWeight: '800',
        color: theme.colors.primary,
        marginTop: 6,
    },
    receiptSection: {
        marginTop: theme.spacing.m,
        paddingBottom: theme.spacing.m,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    receiptSectionTitle: {
        fontSize: 11,
        fontWeight: '700',
        color: theme.colors.subtext,
        letterSpacing: 0.8,
        marginBottom: theme.spacing.s,
    },
    receiptRouteLabel: {
        fontSize: 12,
        color: theme.colors.subtext,
    },
    receiptRouteText: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.text,
    },
    receiptRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginVertical: 4,
    },
    receiptRowLabel: {
        fontSize: 13,
        color: theme.colors.subtext,
    },
    receiptRowValue: {
        fontSize: 13,
        color: theme.colors.text,
        fontWeight: '600',
    },
    receiptDivider: {
        height: 1,
        backgroundColor: '#E0E0E0',
        marginVertical: 8,
    },
    ecoBox: {
        flexDirection: 'row',
        backgroundColor: '#F0FFF4',
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
        marginVertical: theme.spacing.m,
        borderWidth: 1,
        borderColor: '#C6F6D5',
        gap: 8,
    },
    ecoBoxText: {
        flex: 1,
        fontSize: 12,
        color: '#22543D',
        lineHeight: 16,
    },
    modalRepeatBtn: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.colors.primary,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.l,
        marginTop: theme.spacing.s,
        marginBottom: theme.spacing.m,
        gap: 8,
    },
    modalRepeatBtnText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '700',
    },
});
