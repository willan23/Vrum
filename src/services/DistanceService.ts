import { Location } from '../types';

export interface DistanceResult {
    distanceKm: number;
    durationMinutes: number;
    distanceText: string;
    durationText: string;
    source?: 'google' | 'osrm' | 'haversine';
}

/**
 * Service to calculate distance and duration between two points
 * 1. Uses Google Maps Distance Matrix API if valid API key is set
 * 2. Uses OpenStreetMap OSRM Routing API (Free road network driving calculations)
 * 3. Uses Haversine formula as offline emergency fallback
 */
export class DistanceService {
    private apiKey: string;

    constructor(apiKey?: string) {
        const envKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
        this.apiKey = apiKey || envKey || '';
    }

    /**
     * Calculate distance using the best available provider
     */
    async calculateDistance(origin: Location, destination: Location): Promise<DistanceResult> {
        // 1. Try Google Distance Matrix API if API Key looks configured (not empty / not default dummy)
        if (this.apiKey && !this.apiKey.includes('sua_chave') && !this.apiKey.includes('your_key')) {
            try {
                const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${origin.latitude},${origin.longitude}&destinations=${destination.latitude},${destination.longitude}&mode=driving&key=${this.apiKey}`;
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 4000);

                const response = await fetch(url, { signal: controller.signal });
                clearTimeout(timeoutId);
                const data = await response.json();

                if (data.status === 'OK' && data.rows?.[0]?.elements?.[0]?.status === 'OK') {
                    const element = data.rows[0].elements[0];
                    const km = element.distance.value / 1000;
                    const mins = element.duration.value / 60;

                    return {
                        distanceKm: Math.round(km * 10) / 10,
                        durationMinutes: Math.round(mins),
                        distanceText: element.distance.text,
                        durationText: element.duration.text,
                        source: 'google',
                    };
                }
            } catch (error) {
                console.warn('Google Maps API failed/timed out, trying OSRM:', error);
            }
        }

        // 2. Try OpenStreetMap OSRM Free Routing API (Accurate road network calculations)
        try {
            const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${origin.longitude},${origin.latitude};${destination.longitude},${destination.latitude}?overview=false`;
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 4000);

            const response = await fetch(osrmUrl, { signal: controller.signal });
            clearTimeout(timeoutId);

            if (response.ok) {
                const data = await response.json();
                if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
                    const route = data.routes[0];
                    const km = route.distance / 1000;
                    // Add 15% traffic buffer to raw OSRM duration
                    const mins = Math.max(3, (route.duration / 60) * 1.15);

                    return {
                        distanceKm: Math.round(km * 10) / 10,
                        durationMinutes: Math.round(mins),
                        distanceText: `${(Math.round(km * 10) / 10).toFixed(1)} km`,
                        durationText: `${Math.round(mins)} min`,
                        source: 'osrm',
                    };
                }
            }
        } catch (error) {
            console.warn('OSRM routing failed, falling back to Haversine:', error);
        }

        // 3. Emergency Fallback: Haversine formula
        return this.calculateDistanceHaversine(origin, destination);
    }

    /**
     * Fallback: Calculate distance using Haversine formula
     * Estimates road distance (~1.3x straight line) and duration based on 38 km/h city average
     */
    private calculateDistanceHaversine(origin: Location, destination: Location): DistanceResult {
        const R = 6371; // Earth's radius in km
        const dLat = this.toRad(destination.latitude - origin.latitude);
        const dLon = this.toRad(destination.longitude - origin.longitude);

        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(this.toRad(origin.latitude)) *
                Math.cos(this.toRad(destination.latitude)) *
                Math.sin(dLon / 2) *
                Math.sin(dLon / 2);

        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const straightDistanceKm = R * c;

        // Estimate driving distance (typically 1.3x straight line in urban areas)
        const drivingDistanceKm = Math.max(0.5, straightDistanceKm * 1.3);

        // Estimate duration (38 km/h average in city)
        const durationMinutes = Math.max(3, (drivingDistanceKm / 38) * 60);

        return {
            distanceKm: Math.round(drivingDistanceKm * 10) / 10,
            durationMinutes: Math.round(durationMinutes),
            distanceText: `${(Math.round(drivingDistanceKm * 10) / 10).toFixed(1)} km`,
            durationText: `${Math.round(durationMinutes)} min`,
            source: 'haversine',
        };
    }

    private toRad(degrees: number): number {
        return degrees * (Math.PI / 180);
    }
}

export const distanceService = new DistanceService();
