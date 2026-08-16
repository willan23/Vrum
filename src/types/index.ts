export interface Location {
    latitude: number;
    longitude: number;
    address?: string;
}

export type RideCategory = 'X' | 'XL' | 'Green' | 'Black' | 'Electric' | 'Accessible' | 'Moto' | 'Scooter';

export interface RideEstimate {
    id: string;
    provider: 'Uber' | 'Bolt';
    category: RideCategory;
    price: number;
    currency: string;
    etaMinutes: number; // Time to arrive at pickup
    durationMinutes: number; // Trip duration
    co2Token: number; // Mock CO2 footprint score
    deepLink: string;
    surgeMultiplier?: number; // Optional surge pricing multiplier
}

export interface RideService {
    getEstimates(origin: Location, destination: Location): Promise<RideEstimate[]>;
}
