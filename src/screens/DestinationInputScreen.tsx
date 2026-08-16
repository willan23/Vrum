import React from 'react';
import { View, StyleSheet, SafeAreaView, TouchableOpacity, Text, Platform } from 'react-native';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../utils/theme';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';

type DestinationScreenNavigationProp = StackNavigationProp<RootStackParamList, 'DestinationInput'>;

export const DestinationInputScreen = () => {
    const navigation = useNavigation<DestinationScreenNavigationProp>();
    const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || '';

    const handleSelectDestination = (destination: { latitude: number; longitude: number; address: string }) => {
        const origin = {
            latitude: 38.7223,
            longitude: -9.1393,
            address: 'Minha Localização',
        };

        navigation.navigate('Results', {
            origin,
            destination,
        });
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Para onde vamos?</Text>
            </View>
            <View style={styles.content}>
                {GOOGLE_API_KEY ? (
                    <GooglePlacesAutocomplete
                        placeholder="Pesquisar destino em Portugal..."
                        onPress={(data, details = null) => {
                            const destination = {
                                latitude: details?.geometry?.location.lat || 38.7077,
                                longitude: details?.geometry?.location.lng || -9.1365,
                                address: data.description,
                            };
                            handleSelectDestination(destination);
                        }}
                        query={{
                            key: GOOGLE_API_KEY,
                            language: 'pt',
                            components: 'country:pt',
                        }}
                        fetchDetails={true}
                        styles={{
                            container: {
                                flex: 0,
                            },
                            textInput: {
                                backgroundColor: theme.colors.card,
                                borderRadius: theme.borderRadius.m,
                                fontSize: 16,
                                height: 50,
                                paddingHorizontal: 15,
                                ...theme.shadows.default,
                            },
                            listView: {
                                marginTop: 10,
                                backgroundColor: theme.colors.background,
                            },
                        }}
                        enablePoweredByContainer={false}
                    />
                ) : (
                    <View style={styles.demoList}>
                        <Text style={styles.demoTitle}>Destinos Populares (Modo Demo)</Text>
                        <TouchableOpacity
                            style={styles.demoItem}
                            onPress={() =>
                                handleSelectDestination({
                                    latitude: 38.7077,
                                    longitude: -9.1365,
                                    address: 'Praça do Comércio, Lisboa',
                                })
                            }
                        >
                            <Ionicons name="location" size={20} color={theme.colors.primary} />
                            <Text style={styles.demoItemText}>Praça do Comércio</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.demoItem}
                            onPress={() =>
                                handleSelectDestination({
                                    latitude: 38.6979,
                                    longitude: -9.2061,
                                    address: 'Torre de Belém, Lisboa',
                                })
                            }
                        >
                            <Ionicons name="location" size={20} color={theme.colors.primary} />
                            <Text style={styles.demoItemText}>Torre de Belém</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.demoItem}
                            onPress={() =>
                                handleSelectDestination({
                                    latitude: 38.7756,
                                    longitude: -9.1354,
                                    address: 'Aeroporto Humberto Delgado',
                                })
                            }
                        >
                            <Ionicons name="airplane" size={20} color={theme.colors.primary} />
                            <Text style={styles.demoItemText}>Aeroporto de Lisboa</Text>
                        </TouchableOpacity>
                    </View>
                )}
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
        paddingTop: Platform.OS === 'ios' ? 50 : 35,
        backgroundColor: theme.colors.card,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    backButton: {
        padding: theme.spacing.s,
        marginRight: theme.spacing.s,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.text,
    },
    content: {
        flex: 1,
        padding: theme.spacing.m,
    },
    demoList: {
        marginTop: theme.spacing.m,
    },
    demoTitle: {
        fontSize: 13,
        fontWeight: '700',
        color: theme.colors.subtext,
        marginBottom: theme.spacing.m,
    },
    demoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.card,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
        marginBottom: theme.spacing.s,
        gap: 10,
        ...theme.shadows.default,
    },
    demoItemText: {
        fontSize: 15,
        fontWeight: '600',
        color: theme.colors.text,
    },
});
