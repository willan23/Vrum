import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';
import { View, ActivityIndicator } from 'react-native';
import { HomeScreen } from '../screens/HomeScreen';
import { DestinationInputScreen } from '../screens/DestinationInputScreen';
import { RouteInputScreen } from '../screens/RouteInputScreen';
import { ResultsScreen } from '../screens/ResultsScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { ProfileEditScreen } from '../screens/ProfileEditScreen';
import { PaymentsScreen } from '../screens/PaymentsScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { HelpScreen } from '../screens/HelpScreen';
import { Location } from '../types';
import { useAuth } from '../services/AuthContext';
import { theme } from '../utils/theme';

export type RootStackParamList = {
    Login: undefined;
    Home: undefined;
    DestinationInput: undefined;
    RouteInput: undefined;
    Results: {
        origin: Location;
        destination: Location;
    };
    Settings: undefined;
    ProfileEdit: undefined;
    Payments: undefined;
    History: undefined;
    Help: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

export const AppNavigator = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background }}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
        );
    }

    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {!user ? (
                    <Stack.Screen name="Login" component={LoginScreen} />
                ) : (
                    <>
                        <Stack.Screen name="Home" component={HomeScreen} />
                        <Stack.Screen name="RouteInput" component={RouteInputScreen} />
                        <Stack.Screen name="DestinationInput" component={DestinationInputScreen} />
                        <Stack.Screen name="Results" component={ResultsScreen} />
                        <Stack.Screen name="Settings" component={SettingsScreen} />
                        <Stack.Screen name="ProfileEdit" component={ProfileEditScreen} />
                        <Stack.Screen name="Payments" component={PaymentsScreen} />
                        <Stack.Screen name="History" component={HistoryScreen} />
                        <Stack.Screen name="Help" component={HelpScreen} />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
};
