import React from 'react';
import { View, StyleSheet } from 'react-native';
import { GoogleMap, LoadScript, Marker } from '@react-google-maps/api';
import { AppMapProps } from './types';

const containerStyle = {
    width: '100%',
    height: '100%',
};

export const AppMap: React.FC<AppMapProps> = (props) => {
    // Note: In a real app, you should load this script only once at the root level using useJsApiLoader
    // for better performance, but for this component isolation, LoadScript works.

    const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || '';

    return (
        <View style={[props.style, styles.container]}>
            <LoadScript
                googleMapsApiKey={GOOGLE_API_KEY}
                libraries={["places"]}
            >
                <GoogleMap
                    mapContainerStyle={containerStyle}
                    center={{
                        lat: props.region.latitude,
                        lng: props.region.longitude
                    }}
                    zoom={14} // Approximate zoom for the delta
                    options={{
                        disableDefaultUI: true, // Clean look like the design
                        zoomControl: true,
                    }}
                >
                    {/* Add User Location Marker if enabled */}
                    {props.showsUserLocation && (
                        <Marker
                            position={{
                                lat: props.region.latitude,
                                lng: props.region.longitude
                            }}
                            title="Sua Localização"
                        />
                    )}
                </GoogleMap>
            </LoadScript>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#e0e0e0',
        alignItems: 'center',
        justifyContent: 'center',
    },
});
