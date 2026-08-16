import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withTiming,
    interpolate
} from 'react-native-reanimated';
import { theme } from '../utils/theme';

export const SkeletonRideCard = () => {
    const opacity = useSharedValue(0.3);

    useEffect(() => {
        opacity.value = withRepeat(
            withTiming(0.7, { duration: 1000 }),
            -1,
            true
        );
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
    }));

    return (
        <View style={styles.card}>
            <Animated.View style={[styles.logo, animatedStyle]} />
            <View style={styles.info}>
                <Animated.View style={[styles.line, { width: '60%' }, animatedStyle]} />
                <Animated.View style={[styles.line, { width: '40%', marginTop: 8 }, animatedStyle]} />
            </View>
            <View style={styles.priceContainer}>
                <Animated.View style={[styles.price, animatedStyle]} />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.m,
        padding: theme.spacing.m,
        marginBottom: theme.spacing.m,
        flexDirection: 'row',
        alignItems: 'center',
    },
    logo: {
        width: 40,
        height: 40,
        borderRadius: 8,
        backgroundColor: '#E0E0E0',
        marginRight: theme.spacing.m,
    },
    info: {
        flex: 1,
    },
    line: {
        height: 12,
        borderRadius: 6,
        backgroundColor: '#E0E0E0',
    },
    priceContainer: {
        alignItems: 'flex-end',
    },
    price: {
        width: 60,
        height: 24,
        borderRadius: 6,
        backgroundColor: '#E0E0E0',
    },
});
