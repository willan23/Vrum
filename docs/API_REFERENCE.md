# 📚 Referência de API dos Serviços - Vrum

Documentação técnica para desenvolvedores dos serviços e tipos TypeScript do ecossistema **Vrum**.

---

## 1. `GeocodingService`
Localização: `src/services/GeocodingService.ts`

```typescript
import { geocodingService, GeocodingResult } from './services/GeocodingService';
```

### Métodos:

#### `searchPlaces(query: string, countryCode?: string): Promise<GeocodingResult[]>`
Pesquisa locais e moradas em tempo real via OpenStreetMap Photon.
- **Parâmetros**:
  - `query` (*string*): Texto de busca (ex: `"Aeroporto de Lisboa"` ou `"Avenida dos Aliados, Porto"`).
  - `countryCode` (*string*, opcional): Código do país (padrão: `'pt'`).
- **Retorno**: Array de objetos `GeocodingResult` contendo `name`, `address`, `latitude`, `longitude`, `city`, `country`.

#### `reverseGeocode(latitude: number, longitude: number): Promise<string>`
Converte coordenadas GPS em uma morada legível por humanos.
- **Parâmetros**:
  - `latitude` (*number*): Latitude em graus decimais.
  - `longitude` (*number*): Longitude em graus decimais.
- **Retorno**: *string* com o nome da rua, local e cidade.

---

## 2. `DistanceService`
Localização: `src/services/DistanceService.ts`

```typescript
import { distanceService, DistanceResult } from './services/DistanceService';
```

### Métodos:

#### `calculateDistance(origin: Location, destination: Location): Promise<DistanceResult>`
Calcula a distância rodoviária real e tempo de condução entre dois pontos geográficos.
- **Parâmetros**:
  - `origin` (*Location*): Ponto de partida contendo `{ latitude, longitude, address? }`.
  - `destination` (*Location*): Ponto de chegada contendo `{ latitude, longitude, address? }`.
- **Retorno**: `DistanceResult` contendo:
  - `distanceKm` (*number*): Distância percorrida em quilômetros.
  - `durationMinutes` (*number*): Duração estimada em minutos.
  - `source` (*'google' | 'osrm' | 'haversine'*): Fonte utilizada no cálculo.

---

## 3. `PricingService`
Localização: `src/services/PricingService.ts`

```typescript
import { pricingService, CITY_TARIFFS } from './services/PricingService';
```

### Métodos:

#### `calculatePrice(serviceId: string, distance: DistanceResult, options?: { city?: string; surgeMultiplier?: number }): number`
Calcula o preço em Euros de acordo com a tabela regulada da cidade e o multiplicador de procura.

#### `calculateETA(serviceId: string, location?: Location): number`
Calcula deterministicamente o tempo de espera estimado para o motorista chegar ao local de recolha (em minutos).

#### `calculateCO2(serviceId: string, distanceKm: number): number`
Calcula as emissões de CO₂ em gramas para a corrida (0g para veículos elétricos e trotinetes; 48g/km para híbridos; 122g/km para veículos a combustão).

#### `getRealSurgeMultiplier(location?: Location): Promise<{ multiplier: number; reason?: string }>`
Consulta as regras de horário de ponta e a API Open-Meteo para retornar o multiplicador de tarifa dinâmica e o motivo (ex: *"Horário de ponta + Chuva 🌧️"*).

---

## 4. `RideService`
Localização: `src/services/RideService.ts`

```typescript
import { rideService } from './services/RideService';
```

### Métodos:

#### `getEstimates(origin: Location, destination: Location, city?: string): Promise<RideEstimate[]>`
Calcula e retorna a matriz ordenada com as 11 opções de serviços (Uber, Bolt e Trotinetes) com preços, ETAs, CO₂, multiplicador de surge e Deep Links.

---

## 5. `StorageService`
Localização: `src/services/StorageService.ts`

```typescript
import { storageService, StoredTrip, SavedPlace, PaymentMethodItem, PromoCoupon } from './services/StorageService';
```

### Métodos Principais:
- `getRecentSearches()` / `saveRecentSearch(origin, destination)` / `clearRecentSearches()`
- `getTripHistory()` / `addTrip(trip)` / `clearTripHistory()`
- `getSavedPlaces()` / `savePlace(place)`
- `getPaymentMethods()` / `addPaymentMethod(method)` / `setDefaultPaymentMethod(id)` / `removePaymentMethod(id)`
- `getActiveCoupon()` / `applyCoupon(code)` / `removeActiveCoupon()`
- `getUserStats()`: Retorna total de viagens, km percorridos, kg de CO₂ poupados e classificação.
