import AsyncStorage from '@react-native-async-storage/async-storage';
import { Location, RideEstimate } from '../types';

export interface SavedPlace {
    id: string;
    title: string;
    icon: string;
    address: string;
    location: Location;
}

export interface StoredTrip {
    id: string;
    date: string;
    timestamp: number;
    origin: Location;
    destination: Location;
    provider: 'Uber' | 'Bolt';
    category: string;
    price: number;
    originalPrice?: number;
    discount?: number;
    distanceKm: number;
    durationMinutes: number;
    co2Token: number;
    status: 'Concluído' | 'Em curso' | 'Cancelado';
}

export interface PaymentMethodItem {
    id: string;
    type: 'card' | 'mbway' | 'applepay' | 'cash';
    brand?: string;
    last4?: string;
    holderName?: string;
    phoneNumber?: string;
    isDefault: boolean;
}

export interface PromoCoupon {
    code: string;
    description: string;
    discountType: 'percentage' | 'fixed';
    discountValue: number; // e.g. 10 for 10% or 5 for 5€
    minSpend?: number;
}

export interface UserStats {
    totalTrips: number;
    totalDistanceKm: number;
    totalCo2SavedKg: number;
    rating: number;
}

const STORAGE_KEYS = {
    RECENT_SEARCHES: '@vrum_recent_searches',
    TRIP_HISTORY: '@vrum_trip_history',
    SAVED_PLACES: '@vrum_saved_places',
    PAYMENT_METHODS: '@vrum_payment_methods',
    ACTIVE_COUPON: '@vrum_active_coupon',
    USER_PROFILE: '@vrum_user_profile',
    USER_SETTINGS: '@vrum_user_settings',
};

class StorageService {
    // ==========================================
    // RECENT SEARCHES
    // ==========================================
    async getRecentSearches(): Promise<{ origin: Location; destination: Location; timestamp: number }[]> {
        try {
            const data = await AsyncStorage.getItem(STORAGE_KEYS.RECENT_SEARCHES);
            if (data) {
                return JSON.parse(data);
            }
        } catch (e) {
            console.warn('Failed to load recent searches:', e);
        }
        return [];
    }

    async saveRecentSearch(origin: Location, destination: Location): Promise<void> {
        try {
            const existing = await this.getRecentSearches();
            const filtered = existing.filter(
                (item) =>
                    !(
                        item.origin.address === origin.address &&
                        item.destination.address === destination.address
                    )
            );
            const updated = [{ origin, destination, timestamp: Date.now() }, ...filtered].slice(0, 10);
            await AsyncStorage.setItem(STORAGE_KEYS.RECENT_SEARCHES, JSON.stringify(updated));
        } catch (e) {
            console.warn('Failed to save recent search:', e);
        }
    }

    async clearRecentSearches(): Promise<void> {
        try {
            await AsyncStorage.removeItem(STORAGE_KEYS.RECENT_SEARCHES);
        } catch (e) {
            console.warn('Failed to clear recent searches:', e);
        }
    }

    // ==========================================
    // TRIP HISTORY
    // ==========================================
    async getTripHistory(): Promise<StoredTrip[]> {
        try {
            const data = await AsyncStorage.getItem(STORAGE_KEYS.TRIP_HISTORY);
            if (data) {
                return JSON.parse(data);
            }
        } catch (e) {
            console.warn('Failed to load trip history:', e);
        }
        return [];
    }

    async addTrip(trip: Omit<StoredTrip, 'id' | 'date' | 'timestamp'>): Promise<StoredTrip> {
        const now = new Date();
        const formattedDate = `${now.toLocaleDateString('pt-PT', { day: '2-digit', month: 'short' })}, ${now.getHours().toString().padStart(2, '0')}:${now
            .getMinutes()
            .toString()
            .padStart(2, '0')}`;

        const newTrip: StoredTrip = {
            ...trip,
            id: `trip-${Date.now()}`,
            date: formattedDate,
            timestamp: Date.now(),
        };

        const existing = await this.getTripHistory();
        const updated = [newTrip, ...existing];
        await this.saveTrips(updated);
        return newTrip;
    }

    private async saveTrips(trips: StoredTrip[]): Promise<void> {
        try {
            await AsyncStorage.setItem(STORAGE_KEYS.TRIP_HISTORY, JSON.stringify(trips));
        } catch (e) {
            console.warn('Failed to save trips:', e);
        }
    }

    async clearTripHistory(): Promise<void> {
        try {
            await AsyncStorage.setItem(STORAGE_KEYS.TRIP_HISTORY, JSON.stringify([]));
        } catch (e) {
            console.warn('Failed to clear trip history:', e);
        }
    }

    // ==========================================
    // SAVED PLACES (Casa, Trabalho, Favoritos)
    // ==========================================
    async getSavedPlaces(): Promise<SavedPlace[]> {
        try {
            const data = await AsyncStorage.getItem(STORAGE_KEYS.SAVED_PLACES);
            if (data) {
                return JSON.parse(data);
            }
        } catch (e) {
            console.warn('Failed to load saved places:', e);
        }

        const initialPlaces: SavedPlace[] = [
            {
                id: 'home',
                title: 'Casa',
                icon: 'home-outline',
                address: 'Definir morada de Casa',
                location: { latitude: 38.7397, longitude: -9.1453, address: 'Av. da República, Lisboa' },
            },
            {
                id: 'work',
                title: 'Trabalho',
                icon: 'briefcase-outline',
                address: 'Definir morada de Trabalho',
                location: { latitude: 38.7679, longitude: -9.0978, address: 'Parque das Nações, Lisboa' },
            },
            {
                id: 'gym',
                title: 'Ginásio',
                icon: 'fitness-outline',
                address: 'Definir morada de Ginásio',
                location: { latitude: 38.7237, longitude: -9.1623, address: 'Amoreiras Shopping, Lisboa' },
            },
        ];

        await AsyncStorage.setItem(STORAGE_KEYS.SAVED_PLACES, JSON.stringify(initialPlaces));
        return initialPlaces;
    }

    async savePlace(place: SavedPlace): Promise<void> {
        try {
            const places = await this.getSavedPlaces();
            const index = places.findIndex((p) => p.id === place.id);
            if (index >= 0) {
                places[index] = place;
            } else {
                places.push(place);
            }
            await AsyncStorage.setItem(STORAGE_KEYS.SAVED_PLACES, JSON.stringify(places));
        } catch (e) {
            console.warn('Failed to save place:', e);
        }
    }

    // ==========================================
    // PAYMENT METHODS
    // ==========================================
    async getPaymentMethods(): Promise<PaymentMethodItem[]> {
        try {
            const data = await AsyncStorage.getItem(STORAGE_KEYS.PAYMENT_METHODS);
            if (data) {
                return JSON.parse(data);
            }
        } catch (e) {
            console.warn('Failed to load payment methods:', e);
        }

        const initialMethods: PaymentMethodItem[] = [
            {
                id: 'cash-default',
                type: 'cash',
                brand: 'Dinheiro',
                isDefault: true,
            },
            {
                id: 'mbway-default',
                type: 'mbway',
                brand: 'MB WAY',
                phoneNumber: 'Telemóvel registado',
                isDefault: false,
            },
            {
                id: 'applepay-default',
                type: 'applepay',
                brand: 'Apple Pay / Google Pay',
                isDefault: false,
            },
        ];

        await AsyncStorage.setItem(STORAGE_KEYS.PAYMENT_METHODS, JSON.stringify(initialMethods));
        return initialMethods;
    }

    async addPaymentMethod(method: Omit<PaymentMethodItem, 'id'>): Promise<PaymentMethodItem> {
        const newMethod: PaymentMethodItem = {
            ...method,
            id: `pay-${Date.now()}`,
        };

        const existing = await this.getPaymentMethods();
        if (newMethod.isDefault) {
            existing.forEach((m) => (m.isDefault = false));
        }
        const updated = [newMethod, ...existing];
        await AsyncStorage.setItem(STORAGE_KEYS.PAYMENT_METHODS, JSON.stringify(updated));
        return newMethod;
    }

    async setDefaultPaymentMethod(id: string): Promise<void> {
        const methods = await this.getPaymentMethods();
        methods.forEach((m) => (m.isDefault = m.id === id));
        await AsyncStorage.setItem(STORAGE_KEYS.PAYMENT_METHODS, JSON.stringify(methods));
    }

    async removePaymentMethod(id: string): Promise<void> {
        const methods = await this.getPaymentMethods();
        const filtered = methods.filter((m) => m.id !== id);
        if (filtered.length > 0 && !filtered.some((m) => m.isDefault)) {
            filtered[0].isDefault = true;
        }
        await AsyncStorage.setItem(STORAGE_KEYS.PAYMENT_METHODS, JSON.stringify(filtered));
    }

    // ==========================================
    // PROMO COUPONS
    // ==========================================
    private AVAILABLE_COUPONS: Record<string, PromoCoupon> = {
        VRUM10: {
            code: 'VRUM10',
            description: '10% de desconto em todas as boleias',
            discountType: 'percentage',
            discountValue: 10,
        },
        ECOFREE: {
            code: 'ECOFREE',
            description: '5€ de desconto em boleias Green e Elétricas',
            discountType: 'fixed',
            discountValue: 5,
            minSpend: 8,
        },
        BEMVINDO: {
            code: 'BEMVINDO',
            description: '3€ de desconto na primeira viagem',
            discountType: 'fixed',
            discountValue: 3,
        },
    };

    async getActiveCoupon(): Promise<PromoCoupon | null> {
        try {
            const data = await AsyncStorage.getItem(STORAGE_KEYS.ACTIVE_COUPON);
            if (data) {
                return JSON.parse(data);
            }
        } catch (e) {
            console.warn('Failed to load active coupon:', e);
        }
        return null;
    }

    async applyCoupon(code: string): Promise<{ success: boolean; message: string; coupon?: PromoCoupon }> {
        const upper = code.trim().toUpperCase();
        const coupon = this.AVAILABLE_COUPONS[upper];
        if (!coupon) {
            return { success: false, message: 'Código promocional inválido ou expirado.' };
        }

        try {
            await AsyncStorage.setItem(STORAGE_KEYS.ACTIVE_COUPON, JSON.stringify(coupon));
            return { success: true, message: `Cupão ${coupon.code} aplicado com sucesso!`, coupon };
        } catch (e) {
            return { success: false, message: 'Erro ao aplicar o cupão.' };
        }
    }

    async removeActiveCoupon(): Promise<void> {
        try {
            await AsyncStorage.removeItem(STORAGE_KEYS.ACTIVE_COUPON);
        } catch (e) {
            console.warn('Failed to remove active coupon:', e);
        }
    }

    // ==========================================
    // USER STATS
    // ==========================================
    async getUserStats(): Promise<UserStats> {
        const trips = await this.getTripHistory();
        const completedTrips = trips.filter((t) => t.status === 'Concluído');

        const totalTrips = completedTrips.length;
        const totalDistanceKm = completedTrips.reduce((acc, t) => acc + (t.distanceKm || 0), 0);
        // Estimate CO2 saved compared to standard ICE fleet (122g/km)
        const totalCo2SavedKg = completedTrips.reduce((acc, t) => {
            const savedGrams = Math.max(0, (t.distanceKm || 0) * 122 - (t.co2Token || 0));
            return acc + savedGrams / 1000;
        }, 0);

        return {
            totalTrips,
            totalDistanceKm: Math.round(totalDistanceKm * 10) / 10,
            totalCo2SavedKg: Math.round(totalCo2SavedKg * 10) / 10,
            rating: totalTrips > 0 ? 5.0 : 0.0,
        };
    }
}

export const storageService = new StorageService();
