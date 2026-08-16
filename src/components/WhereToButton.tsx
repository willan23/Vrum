import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../utils/theme';

interface WhereToButtonProps {
    onPress: () => void;
}

export const WhereToButton: React.FC<WhereToButtonProps> = ({ onPress }) => {
    return (
        <View style={styles.container}>
            {/* VRUM Logo */}
            <View style={styles.logoContainer}>
                <Image
                    source={require('../../assets/logo.png')}
                    style={styles.logo}
                    resizeMode="contain"
                />
            </View>

            {/* Search Card */}
            <TouchableOpacity style={styles.searchCard} onPress={onPress}>
                {/* Origin Field */}
                <View style={styles.inputRow}>
                    <View style={styles.iconDot} />
                    <Text style={styles.inputText}>De onde?</Text>
                </View>

                <View style={styles.divider} />

                {/* Destination Field */}
                <View style={styles.inputRow}>
                    <View style={styles.iconSquare} />
                    <Text style={styles.inputText}>Para onde?</Text>
                </View>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: '10%',
        left: theme.spacing.m,
        right: theme.spacing.m,
        alignItems: 'center',
    },
    logoContainer: {
        marginBottom: theme.spacing.l,
        alignSelf: 'flex-start',
    },
    logo: {
        width: 120,
        height: 60,
    },
    searchCard: {
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.m,
        width: '100%',
        ...theme.shadows.default,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: theme.spacing.s,
    },
    iconDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: theme.colors.text,
        marginRight: theme.spacing.m,
    },
    iconSquare: {
        width: 10,
        height: 10,
        backgroundColor: theme.colors.text,
        marginRight: theme.spacing.m,
    },
    inputText: {
        fontSize: 16,
        color: theme.colors.subtext,
        flex: 1,
    },
    divider: {
        height: 1,
        backgroundColor: theme.colors.border,
        marginVertical: theme.spacing.xs,
    },
});
