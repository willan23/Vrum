import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TouchableOpacity,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    TextInput,
    Alert
} from 'react-native';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../utils/theme';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import * as Location from 'expo-location';
import { storageService, SavedPlace } from '../services/StorageService';
import { geocodingService, GeocodingResult } from '../services/GeocodingService';

type RouteInputScreenNavigationProp = StackNavigationProp<RootStackParamList, 'RouteInput'>;

interface LocationData {
    latitude: number;
    longitude: number;
    address?: string;
}

export const RouteInputScreen = () => {
    const navigation = useNavigation<RouteInputScreenNavigationProp>();
    const [origin, setOrigin] = useState<LocationData | null>(null);
    const [destination, setDestination] = useState<LocationData | null>(null);
    const [currentLocation, setCurrentLocation] = useState<LocationData | null>(null);
    const [recentSearches, setRecentSearches] = useState<{ origin: LocationData; destination: LocationData }[]>([]);
    const [savedPlaces, setSavedPlaces] = useState<SavedPlace[]>([]);
    const [isLocating, setIsLocating] = useState(false);

    // Live OpenStreetMap Suggestions state
    const [originQuery, setOriginQuery] = useState('');
    const [destQuery, setDestQuery] = useState('');
    const [originSuggestions, setOriginSuggestions] = useState<GeocodingResult[]>([]);
    const [destSuggestions, setDestSuggestions] = useState<GeocodingResult[]>([]);

    // Get API key from environment
    const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || '';
    const hasGoogleKey = GOOGLE_API_KEY.length > 10 && !GOOGLE_API_KEY.includes('sua_chave') && !GOOGLE_API_KEY.includes('your_key');

    // Demo locations for testing
    const demoLocations = {
        aeroporto: {
            latitude: 38.7756,
            longitude: -9.1354,
            address: 'Aeroporto de Lisboa'
        },
        comercio: {
            latitude: 38.7077,
            longitude: -9.1365,
            address: 'Praça do Comércio'
        },
        belem: {
            latitude: 38.6979,
            longitude: -9.2061,
            address: 'Torre de Belém'
        },
        parque: {
            latitude: 38.7297,
            longitude: -9.1503,
            address: 'Parque Eduardo VII'
        },
        oriente: {
            latitude: 38.7679,
            longitude: -9.0978,
            address: 'Estação do Oriente'
        }
    };

    useEffect(() => {
        getCurrentLocation();
        loadHistoryAndPlaces();
    }, []);

    const loadHistoryAndPlaces = async () => {
        const history = await storageService.getRecentSearches();
        setRecentSearches(history as any);
        const places = await storageService.getSavedPlaces();
        setSavedPlaces(places);
    };

    const getCurrentLocation = async () => {
        setIsLocating(true);
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status === 'granted') {
                const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
                const address = await geocodingService.reverseGeocode(loc.coords.latitude, loc.coords.longitude);

                const locData: LocationData = {
                    latitude: loc.coords.latitude,
                    longitude: loc.coords.longitude,
                    address: address || 'Minha Localização',
                };
                setCurrentLocation(locData);
                if (!origin) {
                    setOrigin(locData);
                    setOriginQuery(locData.address || '');
                }
            }
        } catch (error) {
            console.warn('Error getting location:', error);
        } finally {
            setIsLocating(false);
        }
    };

    const handleSearchOriginPlaces = async (text: string) => {
        setOriginQuery(text);
        if (text.length >= 2) {
            const results = await geocodingService.searchPlaces(text);
            setOriginSuggestions(results);
        } else {
            setOriginSuggestions([]);
        }
    };

    const handleSearchDestPlaces = async (text: string) => {
        setDestQuery(text);
        if (text.length >= 2) {
            const results = await geocodingService.searchPlaces(text);
            setDestSuggestions(results);
        } else {
            setDestSuggestions([]);
        }
    };

    const handleSelectOriginSuggestion = (item: GeocodingResult) => {
        const loc: LocationData = {
            latitude: item.latitude,
            longitude: item.longitude,
            address: item.address,
        };
        setOrigin(loc);
        setOriginQuery(item.address);
        setOriginSuggestions([]);
    };

    const handleSelectDestSuggestion = (item: GeocodingResult) => {
        const loc: LocationData = {
            latitude: item.latitude,
            longitude: item.longitude,
            address: item.address,
        };
        setDestination(loc);
        setDestQuery(item.address);
        setDestSuggestions([]);
    };

    const handleSwapLocations = () => {
        const temp = origin;
        const tempQuery = originQuery;

        setOrigin(destination);
        setOriginQuery(destQuery);

        setDestination(temp);
        setDestQuery(tempQuery);
    };

    const handleSelectSavedPlace = (place: SavedPlace) => {
        if (!origin) {
            setOrigin(place.location);
            setOriginQuery(place.location.address || place.title);
        } else {
            setDestination(place.location);
            setDestQuery(place.location.address || place.title);
        }
    };

    const handleSelectRecentSearch = (item: { origin: LocationData; destination: LocationData }) => {
        setOrigin(item.origin);
        setOriginQuery(item.origin.address || '');
        setDestination(item.destination);
        setDestQuery(item.destination.address || '');
    };

    const handleSearch = () => {
        if (!origin || !destination) {
            Alert.alert('Campos Obrigatórios', 'Por favor, selecione origem e destino para continuar.');
            return;
        }

        navigation.navigate('Results', {
            origin,
            destination,
        });
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Planejar Rota</Text>
                </View>

                <ScrollView style={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                    {/* Inputs Card */}
                    <View style={styles.inputsContainer}>
                        {/* Origin Row */}
                        <View style={styles.inputWrapper}>
                            <View style={styles.iconDot} />
                            <View style={styles.autocompleteWrapper}>
                                {hasGoogleKey ? (
                                    <GooglePlacesAutocomplete
                                        placeholder="De onde saímos?"
                                        onPress={(data, details = null) => {
                                            if (details) {
                                                setOrigin({
                                                    latitude: details.geometry.location.lat,
                                                    longitude: details.geometry.location.lng,
                                                    address: data.description,
                                                });
                                            }
                                        }}
                                        query={{
                                            key: GOOGLE_API_KEY,
                                            language: 'pt',
                                            components: 'country:pt',
                                        }}
                                        fetchDetails={true}
                                        enablePoweredByContainer={false}
                                        styles={{
                                            textInput: styles.googleInput,
                                            container: { flex: 1 },
                                            listView: styles.listView,
                                        }}
                                    />
                                ) : (
                                    <TextInput
                                        style={styles.liveInput}
                                        placeholder="De onde saímos? (digite rua ou local)"
                                        value={originQuery}
                                        onChangeText={handleSearchOriginPlaces}
                                        placeholderTextColor={theme.colors.subtext}
                                    />
                                )}
                                {origin && (
                                    <TouchableOpacity
                                        onPress={() => {
                                            setOrigin(null);
                                            setOriginQuery('');
                                            setOriginSuggestions([]);
                                        }}
                                        style={styles.clearButton}
                                    >
                                        <Ionicons name="close-circle" size={20} color={theme.colors.subtext} />
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>

                        {/* Origin Suggestions Dropdown */}
                        {originSuggestions.length > 0 && (
                            <View style={styles.suggestionsBox}>
                                {originSuggestions.map((item, idx) => (
                                    <TouchableOpacity
                                        key={idx}
                                        style={styles.suggestionItem}
                                        onPress={() => handleSelectOriginSuggestion(item)}
                                    >
                                        <Ionicons name="location-outline" size={16} color={theme.colors.primary} />
                                        <Text style={styles.suggestionText} numberOfLines={1}>
                                            {item.address}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}

                        {/* Divider with Swap Button */}
                        <View style={styles.dividerRow}>
                            <View style={styles.dividerLine} />
                            <TouchableOpacity style={styles.swapButton} onPress={handleSwapLocations}>
                                <Ionicons name="swap-vertical" size={18} color={theme.colors.primary} />
                            </TouchableOpacity>
                        </View>

                        {/* Destination Row */}
                        <View style={styles.inputWrapper}>
                            <View style={styles.iconSquare} />
                            <View style={styles.autocompleteWrapper}>
                                {hasGoogleKey ? (
                                    <GooglePlacesAutocomplete
                                        placeholder="Para onde vamos?"
                                        onPress={(data, details = null) => {
                                            if (details) {
                                                setDestination({
                                                    latitude: details.geometry.location.lat,
                                                    longitude: details.geometry.location.lng,
                                                    address: data.description,
                                                });
                                            }
                                        }}
                                        query={{
                                            key: GOOGLE_API_KEY,
                                            language: 'pt',
                                            components: 'country:pt',
                                        }}
                                        fetchDetails={true}
                                        enablePoweredByContainer={false}
                                        styles={{
                                            textInput: styles.googleInput,
                                            container: { flex: 1 },
                                            listView: styles.listView,
                                        }}
                                    />
                                ) : (
                                    <TextInput
                                        style={styles.liveInput}
                                        placeholder="Para onde vamos? (digite rua ou local)"
                                        value={destQuery}
                                        onChangeText={handleSearchDestPlaces}
                                        placeholderTextColor={theme.colors.subtext}
                                    />
                                )}
                                {destination && (
                                    <TouchableOpacity
                                        onPress={() => {
                                            setDestination(null);
                                            setDestQuery('');
                                            setDestSuggestions([]);
                                        }}
                                        style={styles.clearButton}
                                    >
                                        <Ionicons name="close-circle" size={20} color={theme.colors.subtext} />
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>

                        {/* Destination Suggestions Dropdown */}
                        {destSuggestions.length > 0 && (
                            <View style={styles.suggestionsBox}>
                                {destSuggestions.map((item, idx) => (
                                    <TouchableOpacity
                                        key={idx}
                                        style={styles.suggestionItem}
                                        onPress={() => handleSelectDestSuggestion(item)}
                                    >
                                        <Ionicons name="location-outline" size={16} color={theme.colors.primary} />
                                        <Text style={styles.suggestionText} numberOfLines={1}>
                                            {item.address}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}
                    </View>

                    {/* Current Location Quick Button */}
                    {currentLocation && (
                        <TouchableOpacity
                            style={styles.currentLocationRow}
                            onPress={() => {
                                setOrigin(currentLocation);
                                setOriginQuery(currentLocation.address || 'Minha Localização');
                            }}
                        >
                            <Ionicons name="navigate-circle" size={22} color={theme.colors.primary} />
                            <Text style={styles.currentLocationText}>
                                {isLocating ? 'A localizar...' : 'Usar a minha localização atual'}
                            </Text>
                        </TouchableOpacity>
                    )}

                    {/* Saved Places Shortcuts */}
                    <View style={styles.sectionContainer}>
                        <Text style={styles.sectionTitle}>LOCAIS GUARDADOS</Text>
                        <View style={styles.savedPlacesRow}>
                            {savedPlaces.map((place) => (
                                <TouchableOpacity
                                    key={place.id}
                                    style={styles.savedPlaceChip}
                                    onPress={() => handleSelectSavedPlace(place)}
                                >
                                    <Ionicons name={place.icon as any || 'location-outline'} size={18} color={theme.colors.primary} />
                                    <Text style={styles.savedPlaceText}>{place.title}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Demo Location Quick Pickers */}
                    <View style={styles.sectionContainer}>
                        <Text style={styles.sectionTitle}>SUGESTÕES RÁPIDAS (LISBOA)</Text>
                        <View style={styles.demoPillsContainer}>
                            <TouchableOpacity
                                style={styles.demoPill}
                                onPress={() => {
                                    setOrigin(demoLocations.aeroporto);
                                    setOriginQuery(demoLocations.aeroporto.address);
                                    setDestination(demoLocations.comercio);
                                    setDestQuery(demoLocations.comercio.address);
                                }}
                            >
                                <Text style={styles.demoPillTitle}>✈️ Aeroporto → 🏛️ Praça do Comércio</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.demoPill}
                                onPress={() => {
                                    setOrigin(demoLocations.parque);
                                    setOriginQuery(demoLocations.parque.address);
                                    setDestination(demoLocations.belem);
                                    setDestQuery(demoLocations.belem.address);
                                }}
                            >
                                <Text style={styles.demoPillTitle}>🌳 Parque Eduardo VII → 🗼 Belém</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.demoPill}
                                onPress={() => {
                                    setOrigin(demoLocations.oriente);
                                    setOriginQuery(demoLocations.oriente.address);
                                    setDestination(demoLocations.comercio);
                                    setDestQuery(demoLocations.comercio.address);
                                }}
                            >
                                <Text style={styles.demoPillTitle}>🚉 Oriente → 🏛️ Baixa / Terreiro do Paço</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Recent Searches */}
                    {recentSearches.length > 0 && (
                        <View style={styles.sectionContainer}>
                            <View style={styles.sectionHeaderRow}>
                                <Text style={styles.sectionTitle}>BUSCAS RECENTES</Text>
                                <TouchableOpacity onPress={async () => {
                                    await storageService.clearRecentSearches();
                                    setRecentSearches([]);
                                }}>
                                    <Text style={styles.clearHistoryText}>Limpar</Text>
                                </TouchableOpacity>
                            </View>
                            {recentSearches.map((item, index) => (
                                <TouchableOpacity
                                    key={index}
                                    style={styles.historyItem}
                                    onPress={() => handleSelectRecentSearch(item)}
                                >
                                    <Ionicons name="time-outline" size={20} color={theme.colors.subtext} />
                                    <View style={styles.historyInfo}>
                                        <Text style={styles.historyText} numberOfLines={1}>
                                            {item.origin.address} → {item.destination.address}
                                        </Text>
                                        <Text style={styles.historySubtext}>Toque para comparar preços</Text>
                                    </View>
                                    <Ionicons name="chevron-forward" size={16} color={theme.colors.subtext} />
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}

                    {/* Search / Compare Button */}
                    <TouchableOpacity
                        style={[
                            styles.searchButton,
                            (!origin || !destination) && styles.searchButtonDisabled
                        ]}
                        onPress={handleSearch}
                        disabled={!origin || !destination}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.searchButtonText}>Comparar Boleias</Text>
                        <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    keyboardView: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: theme.spacing.m,
        paddingTop: Platform.OS === 'ios' ? 50 : 35,
        backgroundColor: theme.colors.card,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    backButton: {
        padding: theme.spacing.s,
        marginRight: theme.spacing.m,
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
    inputsContainer: {
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.m,
        ...theme.shadows.default,
        marginBottom: theme.spacing.m,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: theme.colors.primary,
        marginRight: theme.spacing.m,
    },
    iconSquare: {
        width: 10,
        height: 10,
        backgroundColor: theme.colors.text,
        marginRight: theme.spacing.m,
    },
    autocompleteWrapper: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 48,
    },
    liveInput: {
        flex: 1,
        height: 48,
        fontSize: 15,
        color: theme.colors.text,
    },
    googleInput: {
        height: 48,
        fontSize: 15,
        color: theme.colors.text,
        backgroundColor: 'transparent',
    },
    listView: {
        position: 'absolute',
        top: 50,
        left: 0,
        right: 0,
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.m,
        ...theme.shadows.default,
        maxHeight: 180,
        zIndex: 999,
    },
    suggestionsBox: {
        backgroundColor: '#FAFAFA',
        borderRadius: theme.borderRadius.m,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        marginVertical: 6,
        padding: 4,
    },
    suggestionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#EDF2F7',
        gap: 8,
    },
    suggestionText: {
        fontSize: 13,
        color: theme.colors.text,
        flex: 1,
    },
    clearButton: {
        padding: theme.spacing.xs,
    },
    dividerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 4,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#F0F0F0',
        marginLeft: 26,
    },
    swapButton: {
        padding: 6,
        backgroundColor: '#F0F8FF',
        borderRadius: 14,
        marginRight: 4,
    },
    currentLocationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.card,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
        marginBottom: theme.spacing.m,
        gap: 8,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    currentLocationText: {
        color: theme.colors.primary,
        fontSize: 14,
        fontWeight: '600',
    },
    sectionContainer: {
        marginBottom: theme.spacing.l,
    },
    sectionHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.s,
    },
    sectionTitle: {
        fontSize: 11,
        fontWeight: '700',
        color: theme.colors.subtext,
        letterSpacing: 0.8,
        marginBottom: theme.spacing.s,
    },
    clearHistoryText: {
        fontSize: 12,
        color: theme.colors.primary,
        fontWeight: '600',
    },
    savedPlacesRow: {
        flexDirection: 'row',
        gap: 8,
        flexWrap: 'wrap',
    },
    savedPlaceChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.card,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        gap: 6,
    },
    savedPlaceText: {
        fontSize: 13,
        fontWeight: '600',
        color: theme.colors.text,
    },
    demoPillsContainer: {
        gap: 8,
    },
    demoPill: {
        backgroundColor: '#F7FAFC',
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    demoPillTitle: {
        fontSize: 13,
        fontWeight: '600',
        color: theme.colors.text,
    },
    historyItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: theme.spacing.m,
        paddingHorizontal: theme.spacing.s,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    historyInfo: {
        marginLeft: theme.spacing.m,
        flex: 1,
    },
    historyText: {
        fontSize: 14,
        color: theme.colors.text,
        fontWeight: '600',
    },
    historySubtext: {
        fontSize: 11,
        color: theme.colors.subtext,
        marginTop: 2,
    },
    searchButton: {
        backgroundColor: theme.colors.primary,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.l,
        marginTop: theme.spacing.s,
        marginBottom: theme.spacing.xl,
        ...theme.shadows.default,
        gap: 8,
    },
    searchButtonDisabled: {
        backgroundColor: '#A0CBE8',
    },
    searchButtonText: {
        color: '#FFFFFF',
        fontSize: 17,
        fontWeight: '700',
    },
});
