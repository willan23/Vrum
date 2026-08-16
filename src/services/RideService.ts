import { Location, RideEstimate, RideService as IRideService } from '../types';
import { distanceService, DistanceResult } from './DistanceService';
import { pricingService } from './PricingService';

/**
 * RideService coordinating real distance and parametric market tariff calculations
 */
export class RideService implements IRideService {
    async getEstimates(
        origin: Location,
        destination: Location,
        city?: string
    ): Promise<RideEstimate[]> {
        // Calculate real road network distance via OSRM / Google
        const distance = await distanceService.calculateDistance(origin, destination);

        // Get dynamic surge pricing based on commute hours and real-time weather (Open-Meteo)
        const surgeData = await pricingService.getRealSurgeMultiplier(origin);

        const estimates: RideEstimate[] = [];

        // 1. UBER SERVICES
        estimates.push(
            this.createEstimate('uber-x', 'Uber', 'X', origin, destination, distance, surgeData.multiplier, city),
            this.createEstimate('uber-green', 'Uber', 'Green', origin, destination, distance, surgeData.multiplier, city),
            this.createEstimate('uber-comfort', 'Uber', 'Comfort', origin, destination, distance, surgeData.multiplier, city),
            this.createEstimate('uber-xl', 'Uber', 'XL', origin, destination, distance, surgeData.multiplier, city),
            this.createEstimate('uber-assist', 'Uber', 'Accessible', origin, destination, distance, surgeData.multiplier, city)
        );

        // 2. BOLT SERVICES
        estimates.push(
            this.createEstimate('bolt-economy', 'Bolt', 'Economy', origin, destination, distance, surgeData.multiplier, city),
            this.createEstimate('bolt-comfort', 'Bolt', 'Comfort', origin, destination, distance, surgeData.multiplier, city),
            this.createEstimate('bolt-xl', 'Bolt', 'XL', origin, destination, distance, surgeData.multiplier, city),
            this.createEstimate('bolt-electric', 'Bolt', 'Electric', origin, destination, distance, surgeData.multiplier, city)
        );

        // 3. ELECTRIC SCOOTERS (Only for short urban distances <= 6km)
        if (distance.distanceKm <= 6) {
            estimates.push(
                this.createScooterEstimate('uber-scooter', 'Uber', origin, destination, distance),
                this.createScooterEstimate('bolt-scooter', 'Bolt', origin, destination, distance)
            );
        }

        // Sort by price (cheapest first)
        return estimates.sort((a, b) => a.price - b.price);
    }

    private createEstimate(
        serviceId: string,
        provider: 'Uber' | 'Bolt',
        category: string,
        origin: Location,
        destination: Location,
        distance: DistanceResult,
        surgeMultiplier: number,
        city?: string
    ): RideEstimate {
        const price = pricingService.calculatePrice(serviceId, distance, {
            city,
            surgeMultiplier,
        });

        const etaMinutes = pricingService.calculateETA(serviceId, origin);
        const co2Token = pricingService.calculateCO2(serviceId, distance.distanceKm);
        const deepLink = this.generateDeepLink(provider, origin, destination, serviceId);

        return {
            id: serviceId,
            provider,
            category: category as any,
            price,
            currency: 'EUR',
            etaMinutes,
            durationMinutes: Math.round(distance.durationMinutes),
            co2Token,
            deepLink,
            surgeMultiplier: surgeMultiplier > 1 ? surgeMultiplier : undefined,
        };
    }

    private createScooterEstimate(
        serviceId: string,
        provider: 'Uber' | 'Bolt',
        origin: Location,
        destination: Location,
        distance: DistanceResult
    ): RideEstimate {
        const price = pricingService.calculatePrice('scooter', distance);
        const deepLink = this.generateDeepLink(provider, origin, destination, 'scooter');
        // Scooters typically parked within 1-2 minutes in urban areas
        const etaMinutes = 2;

        return {
            id: serviceId,
            provider,
            category: 'Scooter',
            price,
            currency: 'EUR',
            etaMinutes,
            durationMinutes: Math.max(3, Math.round(distance.durationMinutes * 0.85)),
            co2Token: 0,
            deepLink,
        };
    }

    private generateDeepLink(
        provider: 'Uber' | 'Bolt',
        origin: Location,
        destination: Location,
        productId?: string
    ): string {
        const origAddr = encodeURIComponent(origin.address || 'Origem');
        const destAddr = encodeURIComponent(destination.address || 'Destino');

        if (provider === 'Uber') {
            let link = `uber://?client_id=Vrum&action=setPickup`;
            link += `&pickup[latitude]=${origin.latitude}&pickup[longitude]=${origin.longitude}&pickup[nickname]=${origAddr}`;
            link += `&dropoff[latitude]=${destination.latitude}&dropoff[longitude]=${destination.longitude}&dropoff[nickname]=${destAddr}`;

            if (productId && productId !== 'uber-x') {
                link += `&product_id=${productId.replace('uber-', '')}`;
            }
            return link;
        } else {
            let link = `bolt://riderequest?`;
            link += `pickup_lat=${origin.latitude}&pickup_lng=${origin.longitude}`;
            link += `&destination_lat=${destination.latitude}&destination_lng=${destination.longitude}`;
            return link;
        }
    }
}

export const rideService = new RideService();
