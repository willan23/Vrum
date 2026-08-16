
import React from 'react';
import { TouchableOpacity, StyleSheet, Image, View, Platform } from 'react-native';
import { useAuth } from '../services/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../utils/theme';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';

export const ProfileButton = () => {
    const { user } = useAuth();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

    return (
        <TouchableOpacity
            style={styles.container}
            onPress={() => navigation.navigate('Settings')}
        >
            {user?.photoURL ? (
                <Image source={{ uri: user.photoURL }} style={styles.image} />
            ) : (
                <View style={styles.placeholder}>
                    <Ionicons name="person" size={20} color={theme.colors.subtext} />
                </View>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 50 : 20,
        left: 20,
        zIndex: 10,
        backgroundColor: theme.colors.card,
        borderRadius: 25,
        width: 45,
        height: 45,
        justifyContent: 'center',
        alignItems: 'center',
        ...theme.shadows.default,
    },
    image: {
        width: 45,
        height: 45,
        borderRadius: 22.5,
    },
    placeholder: {
        width: 45,
        height: 45,
        borderRadius: 22.5,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F0F0F0',
    }
});
