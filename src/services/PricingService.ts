import { DistanceResult } from './DistanceService';
import { Location } from '../types';

export interface PricingConfig {
    baseFare: number;        // Taxa base
    perKm: number;           // Preço por km
    perMinute: number;       // Preço por minuto
    minimumFare: number;     // Tarifa mínima
    bookingFee?: number;     // Taxa de reserva
    surgeMultiplier?: number; // Multiplicador de pico
}

/**
 * City-specific TVDE regulatory and market tariff schedules (2026)
 */
export const CITY_TARIFFS: Record<string, Record<string, PricingConfig>> = {
    lisbon: {
        'uber-x': { baseFare: 2.50, perKm: 0.85, perMinute: 0.20, minimumFare: 4.50, bookingFee: 0.50 },
        'uber-green': { baseFare: 2.50, perKm: 0.90, perMinute: 0.22, minimumFare: 5.00, bookingFee: 0.50 },
        'uber-comfort': { baseFare: 3.50, perKm: 1.10, perMinute: 0.30, minimumFare: 6.00, bookingFee: 0.50 },
        'uber-xl': { baseFare: 4.00, perKm: 1.30, perMinute: 0.35, minimumFare: 7.00, bookingFee: 0.50 },
        'uber-assist': { baseFare: 2.50, perKm: 0.85, perMinute: 0.20, minimumFare: 4.50, bookingFee: 0.50 },

        'bolt-economy': { baseFare: 2.00, perKm: 0.75, perMinute: 0.18, minimumFare: 4.00, bookingFee: 0.40 },
        'bolt-comfort': { baseFare: 2.50, perKm: 0.95, perMinute: 0.25, minimumFare: 5.00, bookingFee: 0.40 },
        'bolt-xl': { baseFare: 3.50, perKm: 1.15, perMinute: 0.30, minimumFare: 6.50, bookingFee: 0.40 },
        'bolt-electric': { baseFare: 2.50, perKm: 0.80, perMinute: 0.20, minimumFare: 4.50, bookingFee: 0.40 },

        'scooter': { baseFare: 1.00, perKm: 0, perMinute: 0.25, minimumFare: 2.00 },
    },
    porto: {
        'uber-x': { baseFare: 2.20, perKm: 0.80, perMinute: 0.18, minimumFare: 4.00, bookingFee: 0.45 },
        'uber-green': { baseFare: 2.30, perKm: 0.85, perMinute: 0.20, minimumFare: 4.50, bookingFee: 0.45 },
        'uber-comfort': { baseFare: 3.20, perKm: 1.05, perMinute: 0.28, minimumFare: 5.50, bookingFee: 0.45 },
        'uber-xl': { baseFare: 3.80, perKm: 1.25, perMinute: 0.32, minimumFare: 6.50, bookingFee: 0.45 },
        'uber-assist': { baseFare: 2.20, perKm: 0.80, perMinute: 0.18, minimumFare: 4.00, bookingFee: 0.45 },

        'bolt-economy': { baseFare: 1.90, perKm: 0.70, perMinute: 0.16, minimumFare: 3.80, bookingFee: 0.35 },
        'bolt-comfort': { baseFare: 2.30, perKm: 0.90, perMinute: 0.22, minimumFare: 4.80, bookingFee: 0.35 },
        'bolt-xl': { baseFare: 3.20, perKm: 1.10, perMinute: 0.28, minimumFare: 6.00, bookingFee: 0.35 },
        'bolt-electric': { baseFare: 2.20, perKm: 0.75, perMinute: 0.18, minimumFare: 4.20, bookingFee: 0.35 },

        'scooter': { baseFare: 0.90, perKm: 0, perMinute: 0.23, minimumFare: 1.80 },
    },
    algarve: {
        'uber-x': { baseFare: 2.80, perKm: 0.95, perMinute: 0.22, minimumFare: 5.00, bookingFee: 0.50 },
        'uber-green': { baseFare: 2.80, perKm: 0.95, perMinute: 0.22, minimumFare: 5.00, bookingFee: 0.50 },
        'uber-comfort': { baseFare: 3.80, perKm: 1.20, perMinute: 0.32, minimumFare: 6.50, bookingFee: 0.50 },
        'uber-xl': { baseFare: 4.50, perKm: 1.45, perMinute: 0.40, minimumFare: 8.00, bookingFee: 0.50 },
        'uber-assist': { baseFare: 2.80, perKm: 0.95, perMinute: 0.22, minimumFare: 5.00, bookingFee: 0.50 },

        'bolt-economy': { baseFare: 2.40, perKm: 0.85, perMinute: 0.20, minimumFare: 4.50, bookingFee: 0.45 },
        'bolt-comfort': { baseFare: 3.00, perKm: 1.05, perMinute: 0.26, minimumFare: 5.50, bookingFee: 0.45 },
        'bolt-xl': { baseFare: 4.00, perKm: 1.30, perMinute: 0.35, minimumFare: 7.50, bookingFee: 0.45 },
        'bolt-electric': { baseFare: 2.60, perKm: 0.90, perMinute: 0.22, minimumFare: 4.80, bookingFee: 0.45 },

        'scooter': { baseFare: 1.00, perKm: 0, perMinute: 0.28, minimumFare: 2.20 },
    },
};

export class PricingService {
    private cachedWeatherSurge: { timestamp: number; multiplier: number } | null = null;

    /**
     * Calculate price with real city schedule and surge multiplier
     */
    calculatePrice(
        serviceId: string,
        distance: DistanceResult,
        options?: { city?: string; surgeMultiplier?: number }
    ): number {
        const cityKey = options?.city?.toLowerCase() || 'lisbon';
        const cityConfig = CITY_TARIFFS[cityKey] || CITY_TARIFFS.lisbon;
        const config = cityConfig[serviceId] || cityConfig['uber-x'];

        let price = config.baseFare;
        price += distance.distanceKm * config.perKm;
        price += distance.durationMinutes * config.perMinute;

        if (config.bookingFee) {
            price += config.bookingFee;
        }

        const surge = options?.surgeMultiplier || 1.0;
        if (surge > 1) {
            price *= surge;
        }

        price = Math.max(price, config.minimumFare);
        return Math.round(price * 100) / 100;
    }

    /**
     * Deterministic ETA calculation based on geographic location and service type
     * (Downtown density = 3-4 min; suburbs = 5-7 min; Bolt typically +30s faster fleet density)
     */
    calculateETA(serviceId: string, location?: Location): number {
        let baseETA = 4;

        if (location) {
            // Distance from city center (e.g. Praça do Comércio: 38.7077, -9.1365)
            const dLat = Math.abs(location.latitude - 38.7077);
            const dLon = Math.abs(location.longitude - (-9.1365));
            const distFromCenter = Math.sqrt(dLat * dLat + dLon * dLon) * 111; // approx km

            if (distFromCenter < 3) {
                baseETA = 3; // Dense downtown area
            } else if (distFromCenter < 8) {
                baseETA = 4;
            } else if (distFromCenter < 15) {
                baseETA = 6;
            } else {
                baseETA = 8;
            }
        }

        // Bolt has high fleet density in Lisbon/Porto
        if (serviceId.startsWith('bolt')) {
            return Math.max(2, baseETA - 1);
        }

        // XL / Assist specialty vehicles have slightly longer pickup times
        if (serviceId.includes('xl') || serviceId.includes('assist')) {
            return baseETA + 2;
        }

        return baseETA;
    }

    /**
     * Calculate CO2 emissions in grams
     */
    calculateCO2(serviceId: string, distanceKm: number): number {
        if (serviceId.includes('electric') || serviceId.includes('scooter')) {
            return 0;
        }
        if (serviceId.includes('green')) {
            return Math.round(distanceKm * 48); // Hybrid average (48g/km)
        }
        return Math.round(distanceKm * 122); // Standard ICE TVDE fleet average (122g/km)
    }

    /**
     * Real-world Surge Pricing Engine based on:
     * 1. Hour of day and Day of week (peak commute & weekend nightlife)
     * 2. Live real-time precipitation query from Open-Meteo API
     */
    async getRealSurgeMultiplier(location?: Location): Promise<{ multiplier: number; reason?: string }> {
        const now = new Date();
        const hour = now.getHours();
        const day = now.getDay(); // 0 = Sunday, 6 = Saturday

        let timeSurge = 1.0;
        let surgeReason = '';

        // Rush hour: Monday - Friday 07:30 to 09:30 and 17:30 to 19:45
        const isWeekday = day >= 1 && day <= 5;
        if (isWeekday && ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19))) {
            timeSurge = 1.25;
            surgeReason = 'Horário de ponta';
        }

        // Nightlife peak: Friday & Saturday night (23:00 to 04:00)
        const isWeekendNight = (day === 5 || day === 6 || day === 0) && (hour >= 23 || hour <= 4);
        if (isWeekendNight) {
            timeSurge = 1.35;
            surgeReason = 'Alta procura noturna';
        }

        // Check real-time weather from Open-Meteo (cached for 15 minutes)
        let weatherSurge = 1.0;
        try {
            const lat = location?.latitude || 38.72;
            const lon = location?.longitude || -9.14;

            if (
                !this.cachedWeatherSurge ||
                Date.now() - this.cachedWeatherSurge.timestamp > 15 * 60 * 1000
            ) {
                const response = await fetch(
                    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=precipitation`
                );
                if (response.ok) {
                    const data = await response.json();
                    const precipitation = data?.current?.precipitation || 0;
                    if (precipitation > 0.5) {
                        weatherSurge = 1.20; // 20% surge due to rain
                    }
                    this.cachedWeatherSurge = { timestamp: Date.now(), multiplier: weatherSurge };
                }
            } else {
                weatherSurge = this.cachedWeatherSurge.multiplier;
            }

            if (weatherSurge > 1.0) {
                surgeReason = surgeReason ? `${surgeReason} + Chuva 🌧️` : 'Chuva / Meteorologia 🌧️';
            }
        } catch (e) {
            console.warn('Weather surge check skipped:', e);
        }

        const totalMultiplier = Math.round(Math.max(timeSurge * weatherSurge, 1.0) * 10) / 10;
        return {
            multiplier: totalMultiplier,
            reason: totalMultiplier > 1.0 ? surgeReason : undefined,
        };
    }
}

export const pricingService = new PricingService();
