import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { Autocomplete } from '@react-google-maps/api';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../utils/theme';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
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
    const [isReady, setIsReady] = useState(false);
    const [origin, setOrigin] = useState<LocationData | null>(null);
    const [destination, setDestination] = useState<LocationData | null>(null);
    const [savedPlaces, setSavedPlaces] = useState<SavedPlace[]>([]);
    const [recentSearches, setRecentSearches] = useState<{ origin: LocationData; destination: LocationData }[]>([]);

    const [originQuery, setOriginQuery] = useState('');
    const [destQuery, setDestQuery] = useState('');
    const [originSuggestions, setOriginSuggestions] = useState<GeocodingResult[]>([]);
    const [destSuggestions, setDestSuggestions] = useState<GeocodingResult[]>([]);

    const originAutocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
    const destinationAutocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
    const originInputRef = useRef<HTMLInputElement | null>(null);
    const destinationInputRef = useRef<HTMLInputElement | null>(null);

    // Demo locations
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
        loadData();

        if (typeof window !== 'undefined') {
            const checkGoogleMaps = setInterval(() => {
                if (window.google && window.google.maps && window.google.maps.places) {
                    setIsReady(true);
                    clearInterval(checkGoogleMaps);
                }
            }, 100);

            return () => clearInterval(checkGoogleMaps);
        }
    }, []);

    const loadData = async () => {
        const places = await storageService.getSavedPlaces();
        setSavedPlaces(places);
        const recents = await storageService.getRecentSearches();
        setRecentSearches(recents as any);
    };

    const handleSearchOrigin = async (text: string) => {
        setOriginQuery(text);
        if (text.length >= 2) {
            const results = await geocodingService.searchPlaces(text);
            setOriginSuggestions(results);
        } else {
            setOriginSuggestions([]);
        }
    };

    const handleSearchDest = async (text: string) => {
        setDestQuery(text);
        if (text.length >= 2) {
            const results = await geocodingService.searchPlaces(text);
            setDestSuggestions(results);
        } else {
            setDestSuggestions([]);
        }
    };

    const handleSelectOrigin = (item: GeocodingResult) => {
        setOrigin({
            latitude: item.latitude,
            longitude: item.longitude,
            address: item.address,
        });
        setOriginQuery(item.address);
        setOriginSuggestions([]);
        if (originInputRef.current) originInputRef.current.value = item.address;
    };

    const handleSelectDest = (item: GeocodingResult) => {
        setDestination({
            latitude: item.latitude,
            longitude: item.longitude,
            address: item.address,
        });
        setDestQuery(item.address);
        setDestSuggestions([]);
        if (destinationInputRef.current) destinationInputRef.current.value = item.address;
    };

    const onOriginLoad = (autocomplete: google.maps.places.Autocomplete) => {
        originAutocompleteRef.current = autocomplete;
    };

    const onDestinationLoad = (autocomplete: google.maps.places.Autocomplete) => {
        destinationAutocompleteRef.current = autocomplete;
    };

    const onOriginPlaceChanged = () => {
        if (originAutocompleteRef.current) {
            const place = originAutocompleteRef.current.getPlace();
            if (place.geometry && place.geometry.location) {
                const locationData: LocationData = {
                    latitude: place.geometry.location.lat(),
                    longitude: place.geometry.location.lng(),
                    address: place.formatted_address || place.name || 'Origem'
                };
                setOrigin(locationData);
                setOriginQuery(locationData.address || '');

                setTimeout(() => {
                    if (destinationInputRef.current) {
                        destinationInputRef.current.focus();
                    }
                }, 100);
            }
        }
    };

    const onDestinationPlaceChanged = () => {
        if (destinationAutocompleteRef.current) {
            const place = destinationAutocompleteRef.current.getPlace();
            if (place.geometry && place.geometry.location) {
                const locationData: LocationData = {
                    latitude: place.geometry.location.lat(),
                    longitude: place.geometry.location.lng(),
                    address: place.formatted_address || place.name || 'Destino'
                };
                setDestination(locationData);
                setDestQuery(locationData.address || '');
            }
        }
    };

    const handleSwap = () => {
        const temp = origin;
        const tempQ = originQuery;

        setOrigin(destination);
        setOriginQuery(destQuery);

        setDestination(temp);
        setDestQuery(tempQ);

        if (originInputRef.current && destinationInputRef.current) {
            const tempVal = originInputRef.current.value;
            originInputRef.current.value = destinationInputRef.current.value;
            destinationInputRef.current.value = tempVal;
        }
    };

    const setDemoRoute = (orig: LocationData, dest: LocationData) => {
        setOrigin(orig);
        setOriginQuery(orig.address || '');
        setDestination(dest);
        setDestQuery(dest.address || '');

        if (originInputRef.current) originInputRef.current.value = orig.address || '';
        if (destinationInputRef.current) destinationInputRef.current.value = dest.address || '';
    };

    const handleSearch = () => {
        if (origin && destination) {
            navigation.navigate('Results', {
                origin,
                destination
            });
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Planejar Rota</Text>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                <View style={styles.inputsContainer}>
                    {/* Origin Input */}
                    <View style={styles.inputWrapper}>
                        <View style={styles.iconDot} />
                        {isReady ? (
                            <Autocomplete
                                onLoad={onOriginLoad}
                                onPlaceChanged={onOriginPlaceChanged}
                                options={{
                                    componentRestrictions: { country: 'pt' },
                                    fields: ['formatted_address', 'geometry', 'name'],
                                }}
                            >
                                <input
                                    ref={originInputRef}
                                    type="text"
                                    placeholder="De onde saímos? (digite rua ou local)"
                                    style={styles.htmlInput}
                                    defaultValue={origin?.address}
                                    onChange={(e) => handleSearchOrigin(e.target.value)}
                                />
                            </Autocomplete>
                        ) : (
                            <input
                                ref={originInputRef}
                                type="text"
                                placeholder="De onde saímos? (digite rua ou local)"
                                style={styles.htmlInput}
                                value={originQuery}
                                onChange={(e) => handleSearchOrigin(e.target.value)}
                            />
                        )}
                    </View>

                    {/* Origin Suggestions Dropdown */}
                    {originSuggestions.length > 0 && (
                        <View style={styles.suggestionsBox}>
                            {originSuggestions.map((item, idx) => (
                                <TouchableOpacity
                                    key={idx}
                                    style={styles.suggestionItem}
                                    onPress={() => handleSelectOrigin(item)}
                                >
                                    <Ionicons name="location-outline" size={16} color={theme.colors.primary} />
                                    <Text style={styles.suggestionText} numberOfLines={1}>
                                        {item.address}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}

                    {/* Swap Row */}
                    <View style={styles.dividerRow}>
                        <View style={styles.dividerLine} />
                        <TouchableOpacity style={styles.swapButton} onPress={handleSwap}>
                            <Ionicons name="swap-vertical" size={18} color={theme.colors.primary} />
                        </TouchableOpacity>
                    </View>

                    {/* Destination Input */}
                    <View style={styles.inputWrapper}>
                        <View style={styles.iconSquare} />
                        {isReady ? (
                            <Autocomplete
                                onLoad={onDestinationLoad}
                                onPlaceChanged={onDestinationPlaceChanged}
                                options={{
                                    componentRestrictions: { country: 'pt' },
                                    fields: ['formatted_address', 'geometry', 'name'],
                                }}
                            >
                                <input
                                    ref={destinationInputRef}
                                    type="text"
                                    placeholder="Para onde vamos? (digite rua ou local)"
                                    style={styles.htmlInput}
                                    defaultValue={destination?.address}
                                    onChange={(e) => handleSearchDest(e.target.value)}
                                />
                            </Autocomplete>
                        ) : (
                            <input
                                ref={destinationInputRef}
                                type="text"
                                placeholder="Para onde vamos? (digite rua ou local)"
                                style={styles.htmlInput}
                                value={destQuery}
                                onChange={(e) => handleSearchDest(e.target.value)}
                            />
                        )}
                    </View>

                    {/* Destination Suggestions Dropdown */}
                    {destSuggestions.length > 0 && (
                        <View style={styles.suggestionsBox}>
                            {destSuggestions.map((item, idx) => (
                                <TouchableOpacity
                                    key={idx}
                                    style={styles.suggestionItem}
                                    onPress={() => handleSelectDest(item)}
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

                {/* Saved Places */}
                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>LOCAIS GUARDADOS</Text>
                    <View style={styles.savedPlacesRow}>
                        {savedPlaces.map((place) => (
                            <TouchableOpacity
                                key={place.id}
                                style={styles.savedPlaceChip}
                                onPress={() => {
                                    if (!origin) {
                                        setOrigin(place.location);
                                        setOriginQuery(place.address);
                                        if (originInputRef.current) originInputRef.current.value = place.address;
                                    } else {
                                        setDestination(place.location);
                                        setDestQuery(place.address);
                                        if (destinationInputRef.current) destinationInputRef.current.value = place.address;
                                    }
                                }}
                            >
                                <Ionicons name={place.icon as any || 'location-outline'} size={18} color={theme.colors.primary} />
                                <Text style={styles.savedPlaceText}>{place.title}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Demo Routes */}
                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>SUGESTÕES RÁPIDAS (LISBOA)</Text>
                    <View style={styles.demoPillsContainer}>
                        <TouchableOpacity
                            style={styles.demoPill}
                            onPress={() => setDemoRoute(demoLocations.aeroporto, demoLocations.comercio)}
                        >
                            <Text style={styles.demoPillTitle}>✈️ Aeroporto → 🏛️ Praça do Comércio</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.demoPill}
                            onPress={() => setDemoRoute(demoLocations.parque, demoLocations.belem)}
                        >
                            <Text style={styles.demoPillTitle}>🌳 Parque Eduardo VII → 🗼 Belém</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.demoPill}
                            onPress={() => setDemoRoute(demoLocations.oriente, demoLocations.comercio)}
                        >
                            <Text style={styles.demoPillTitle}>🚉 Estação Oriente → 🏛️ Baixa / Chiado</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Recent Searches */}
                {recentSearches.length > 0 && (
                    <View style={styles.sectionContainer}>
                        <Text style={styles.sectionTitle}>PESQUISAS RECENTES</Text>
                        {recentSearches.map((item, index) => (
                            <TouchableOpacity
                                key={index}
                                style={styles.historyItem}
                                onPress={() => setDemoRoute(item.origin, item.destination)}
                            >
                                <Ionicons name="time-outline" size={18} color={theme.colors.subtext} />
                                <View style={styles.historyInfo}>
                                    <Text style={styles.historyText} numberOfLines={1}>
                                        {item.origin.address} → {item.destination.address}
                                    </Text>
                                </View>
                                <Ionicons name="chevron-forward" size={16} color={theme.colors.subtext} />
                            </TouchableOpacity>
                        ))}
                    </View>
                )}

                {/* Search Button */}
                <TouchableOpacity
                    style={[
                        styles.searchButton,
                        (!origin || !destination) && styles.searchButtonDisabled,
                    ]}
                    onPress={handleSearch}
                    disabled={!origin || !destination}
                >
                    <Text style={styles.searchButtonText}>Comparar Boleias</Text>
                    <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
                </TouchableOpacity>
            </ScrollView>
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
    htmlInput: {
        flex: 1,
        height: 48,
        padding: '0 12px',
        fontSize: 15,
        border: 'none',
        backgroundColor: 'transparent',
        outline: 'none',
        color: '#1A202C',
        width: '100%',
    } as any,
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
    sectionContainer: {
        marginBottom: theme.spacing.l,
    },
    sectionTitle: {
        fontSize: 11,
        fontWeight: '700',
        color: theme.colors.subtext,
        letterSpacing: 0.8,
        marginBottom: theme.spacing.s,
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
