import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Dimensions, Alert } from 'react-native';
import { AppMap } from '../components/AppMap';
import * as Location from 'expo-location';
import { WhereToButton } from '../components/WhereToButton';
import { theme } from '../utils/theme';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';

import { ProfileButton } from '../components/ProfileButton';

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

export const HomeScreen = () => {
    const navigation = useNavigation<HomeScreenNavigationProp>();
    const [location, setLocation] = useState<Location.LocationObject | null>(null);

    // Default region (Lisbon for example, or User location)
    const [region, setRegion] = useState({
        latitude: 38.7223,
        longitude: -9.1393,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
    });

    useEffect(() => {
        (async () => {
            // Check platform for permissions/location? Web handles it differently sometimes but expo-location is usually fine.
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permissão negada', 'Precisamos da localização para mostrar boleias perto de ti.');
                return;
            }

            let location = await Location.getCurrentPositionAsync({});
            setLocation(location);
            setRegion({
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
            });
        })();
    }, []);

    const handleWhereToPress = () => {
        navigation.navigate('RouteInput');
    };

    return (
        <View style={styles.container}>
            <ProfileButton />
            <AppMap
                style={styles.map}
                region={region}
                showsUserLocation={true}
            />
            <WhereToButton onPress={handleWhereToPress} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    map: {
        width: Dimensions.get('window').width,
        height: Dimensions.get('window').height,
    },
});
