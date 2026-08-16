import { Location } from '../types';

export interface GeocodingResult {
    name: string;
    address: string;
    latitude: number;
    longitude: number;
    city?: string;
    country?: string;
}

/**
 * Real Geocoding Service using OpenStreetMap (Photon / Nominatim)
 * Works 100% free with zero API key required, covering Portugal and global addresses.
 */
export class GeocodingService {
    /**
     * Search places by text query in real-time
     */
    async searchPlaces(query: string, countryCode: string = 'pt'): Promise<GeocodingResult[]> {
        if (!query || query.trim().length < 2) {
            return [];
        }

        try {
            const encoded = encodeURIComponent(query.trim());
            // Bias towards Portugal (Lisbon coordinates approx 38.72, -9.14)
            const url = `https://photon.komoot.io/api/?q=${encoded}&lat=38.7223&lon=-9.1393&limit=6&lang=default`;

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 3500);

            const response = await fetch(url, { signal: controller.signal });
            clearTimeout(timeoutId);

            if (!response.ok) return [];

            const data = await response.json();
            if (!data || !data.features) return [];

            return data.features.map((item: any) => {
                const props = item.properties || {};
                const coords = item.geometry?.coordinates || [0, 0]; // [lon, lat]

                const street = props.street ? `${props.street}${props.housenumber ? ` ${props.housenumber}` : ''}` : '';
                const placeName = props.name || street || 'Local';
                const city = props.city || props.town || props.village || props.state || '';
                const country = props.country || '';

                const formattedParts = [placeName, city, country].filter(Boolean);
                const fullAddress = formattedParts.join(', ');

                return {
                    name: placeName,
                    address: fullAddress,
                    latitude: coords[1],
                    longitude: coords[0],
                    city,
                    country,
                };
            });
        } catch (error) {
            console.warn('Photon geocoding failed:', error);
            return [];
        }
    }

    /**
     * Reverse geocoding: coordinates to address
     */
    async reverseGeocode(latitude: number, longitude: number): Promise<string> {
        try {
            const url = `https://photon.komoot.io/reverse?lat=${latitude}&lon=${longitude}`;
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 3000);

            const response = await fetch(url, { signal: controller.signal });
            clearTimeout(timeoutId);

            if (!response.ok) return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;

            const data = await response.json();
            if (data && data.features && data.features.length > 0) {
                const props = data.features[0].properties;
                const street = props.street ? `${props.street}${props.housenumber ? ` ${props.housenumber}` : ''}` : '';
                const name = props.name || street;
                const city = props.city || props.town || '';
                return [name, city].filter(Boolean).join(', ') || 'Localização Atual';
            }
        } catch (error) {
            console.warn('Reverse geocode failed:', error);
        }
        return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
    }
}

export const geocodingService = new GeocodingService();
