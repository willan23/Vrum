# 🏛️ Arquitetura do Sistema - Vrum

Este documento descreve a arquitetura técnica, os padrões de projeto, o fluxo de dados e os princípios de engenharia aplicados no **Vrum**.

---

## 🗺️ Visão Geral da Arquitetura

O **Vrum** segue uma arquitetura modular baseada em **Camadas Desacopladas (Layered Architecture)**, priorizando a abordagem **Offline-First**, **Multiplataforma (Android, iOS, Web)** e **Alta Resiliência (Graceful Degradation)**.

```mermaid
graph TD
    subgraph UI_Layer [Camada de Apresentação]
        A[AppNavigator] --> B[HomeScreen]
        A --> C[RouteInputScreen / Web]
        A --> D[ResultsScreen / Web]
        A --> E[HistoryScreen]
        A --> F[PaymentsScreen]
        A --> G[SettingsScreen / ProfileEditScreen]
        A --> H[HelpScreen]
    end

    subgraph Components [Componentes Compartilhados]
        C1[RideCard]
        C2[AppMap Component]
        C3[ErrorBoundary]
    end

    subgraph Domain_Services [Camada de Serviços & Domínio]
        S1[GeocodingService]
        S2[DistanceService]
        S3[PricingService]
        S4[RideService]
        S5[StorageService]
        S6[AuthService]
    end

    subgraph External_APIs [Provedores e Fontes Externas]
        E1[OpenStreetMap Photon API]
        E2[OpenStreetMap OSRM Engine]
        E3[Open-Meteo Weather API]
        E4[Google Maps / Places API]
        E5[Firebase Auth & Firestore]
        E6[Deep Links Uber / Bolt]
    end

    UI_Layer --> Components
    UI_Layer --> Domain_Services
    Components --> Domain_Services
    S1 --> E1
    S1 --> E4
    S2 --> E2
    S2 --> E4
    S3 --> E3
    S4 --> S2
    S4 --> S3
    S4 --> E6
    S5 --> E5
    S6 --> E5
```

---

## 🧩 Detalhamento dos Componentes & Serviços

### 1. `GeocodingService` (`src/services/GeocodingService.ts`)
- **Responsabilidade**: Converter pesquisas de texto em coordenadas GPS georreferenciadas e realizar geocodificação reversa.
- **Estratégia**:
  - *Primária Aberta*: OpenStreetMap Photon (`https://photon.komoot.io/api/`), com bias geográfico para Portugal (`lat=38.72, lon=-9.14`).
  - *Fallback / Complementar*: Google Places API quando chave de API configurada.

### 2. `DistanceService` (`src/services/DistanceService.ts`)
- **Responsabilidade**: Calcular distância rodoviária real (em km) e duração de condução (em minutos).
- **Estratégia em Cascata**:
  1. *Google Distance Matrix API* (se chave configurada e com faturamento).
  2. *OpenStreetMap OSRM Routing Engine* (`https://router.project-osrm.org/route/v1/driving/`) com cálculo em malha viária real.
  3. *Haversine Dinâmico* (fórmula de cálculo esférico corrigida com fator rodoviário de 1.3x para operação 100% offline).

### 3. `PricingService` (`src/services/PricingService.ts`)
- **Responsabilidade**: Calcular tarifas estimadas com base na regulamentação TVDE 2026, horários e condições meteorológicas.
- **Tabelas Tarifárias Multi-Cidades**:
  - **Lisboa**: Base 2.50€, 0.85€/km, 0.20€/min, Mínimo 4.50€.
  - **Porto**: Base 2.20€, 0.80€/km, 0.18€/min, Mínimo 4.00€.
  - **Algarve**: Base 2.80€, 0.95€/km, 0.22€/min, Mínimo 5.00€.
- **Motor de Tarifa Dinâmica (Surge)**:
  - Horário de Ponta em dias úteis (7h30-9h30 e 17h30-19h45): Multiplicador 1.25x.
  - Noites de Fim-de-Semana (23h00-04h00): Multiplicador 1.35x.
  - Chuva em Tempo Real via API Open-Meteo: Adiciona +20% quando precipitação > 0.5 mm/h.

### 4. `RideService` (`src/services/RideService.ts`)
- **Responsabilidade**: Orquestrar o cálculo simultâneo das 11 opções de transporte e formatar os Deep Links oficiais.
- **Matriz de Veículos**:
  - *Uber*: UberX, Uber Green, Uber Comfort, Uber XL, Uber Assist.
  - *Bolt*: Bolt Economy, Bolt Comfort, Bolt XL, Bolt Electric.
  - *Trotinetes*: Uber Scooter, Bolt Scooter (disponíveis para rotas urbanas até 6 km).

### 5. `StorageService` (`src/services/StorageService.ts`)
- **Responsabilidade**: Gerenciamento de persistência local offline-first via `@react-native-async-storage/async-storage`.
- **Coleções Persistidas**:
  - Buscas recentes (`@vrum_recent_searches`).
  - Histórico de viagens com detalhes de recibo e CO₂ (`@vrum_trip_history`).
  - Locais guardados (`@vrum_saved_places`).
  - Métodos de pagamento (`@vrum_payment_methods`).
  - Cupons promocionais ativos (`@vrum_active_coupon`).

### 6. `AuthService` & `AuthContext` (`src/services/AuthService.ts`)
- **Responsabilidade**: Gestão de identidade de utilizadores com Firebase Authentication.
- **Recursos**:
  - Login / Registo com Email e Senha.
  - Recuperação de Palavra-passe via `sendPasswordResetEmail`.
  - **Modo Convidado (Guest Mode)**: Permite acesso total e imediato às funcionalidades de comparação e histórico sem login obrigatório.

---

## 🔒 Princípios de Segurança e Boas Práticas

1. **Zero Exposição de Chaves Secretas**: Todas as chaves e credenciais são isoladas em `.env` e mapeadas via `process.env.EXPO_PUBLIC_*`. O arquivo `.gitignore` bloqueia qualquer envio acidental.
2. **Deep Linking Seguro**: Uso de esquemas de URL oficiais com validação de parâmetros (`encodeURIComponent`) e fallback para as lojas de aplicativos (Google Play e Apple App Store) caso o aplicativo não esteja instalado no aparelho.
3. **Resiliência de Rede**: Todas as chamadas HTTP externas implementam `AbortController` com timeouts de segurança (3.5s a 5s) para evitar bloqueios de interface em redes instáveis.
