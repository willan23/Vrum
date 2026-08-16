# 🚗 Vrum - Comparador Inteligente de TVDE & Micromobilidade

> Compare em tempo real preços, tempos de espera e impacto ecológico (CO₂) entre **Uber**, **Bolt** e **Trotinetes Elétricas** em Portugal e Espanha.

[![GitHub Repo](https://img.shields.io/badge/GitHub-willan23%2FVrum-181717?style=flat-square&logo=github)](https://github.com/willan23/Vrum)
[![Production Web](https://img.shields.io/badge/Production-Live%20on%20Firebase-00E676?style=flat-square&logo=firebase)](https://connect-palop.web.app)
[![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20iOS%20%7C%20Web%20PWA-2196F3?style=flat-square&logo=expo)](https://expo.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)

---

## 🌐 Acesso em Produção

- 🚀 **App Web (Ao Vivo)**: **[https://connect-palop.web.app](https://connect-palop.web.app)**
- 📦 **Repositório Oficial**: **[https://github.com/willan23/Vrum](https://github.com/willan23/Vrum)**

---

## 📱 O Que é o Vrum?

O **Vrum** é um agregador e comparador inteligente de transportes urbanos desenvolvido em **React Native (Expo SDK 54)**. Ele elimina a necessidade de abrir múltiplos aplicativos (Uber, Bolt, trotinetes) para verificar qual serviço está mais barato ou mais rápido no momento.

```
                  ┌─────────────────────────────────┐
                  │   1. Introduzir Destino         │
                  └────────────────┬────────────────┘
                                   │
                                   ▼
                  ┌─────────────────────────────────┐
                  │   2. Roteamento OSRM + TVDE     │
                  │      + Meteorologia em Tempo    │
                  │      Real (Open-Meteo)          │
                  └────────────────┬────────────────┘
                                   │
                                   ▼
                  ┌─────────────────────────────────┐
                  │   3. Comparação de 11 Opções    │
                  │      (Preço, Tempo, CO₂,        │
                  │       Descontos de Cupons)      │
                  └────────────────┬────────────────┘
                                   │
                                   ▼
                  ┌─────────────────────────────────┐
                  │   4. Deep Link Oficial          │
                  │      (Abre Uber / Bolt com      │
                  │       Origem e Destino Prontos) │
                  └─────────────────────────────────┘
```

---

## ✨ Principais Funcionalidades

### 🔍 Comparação Abrangente de 11 Categorias
- **Uber**: UberX, Uber Green (Híbrido/Elétrico 🌱), Uber Comfort, Uber XL, Uber Assist (♿ Mobilidade Reduzida).
- **Bolt**: Bolt Economy, Bolt Comfort, Bolt XL, Bolt Electric (🌱).
- **Trotinetes / Scooters**: Uber Scooter, Bolt Scooter (para trajetos urbanos curtos até 6 km).

### 🗺️ Roteamento e Geocodificação Real Gratuita
- **OpenStreetMap OSRM**: Cálculo rodoviário em malha viária real (distância em km e tempo de condução exato).
- **OpenStreetMap Photon / Nominatim**: Pesquisa e autocompletar de qualquer morada em Portugal e no mundo sem obrigatoriedade de faturamento no Google Cloud.
- **Suporte a Google Maps**: Compatibilidade nativa e web quando `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` for fornecida.

### 🌧️ Motor de Tarifa Dinâmica em Tempo Real
- **Meteorologia ao Vivo (Open-Meteo)**: Deteção de precipitação em tempo real na cidade. Quando chove, o multiplicador de procura é calibrado automaticamente (+20% a +30%), refletindo a realidade dos apps.
- **Horários de Ponta e Vida Noturna**: Multiplicadores automáticos em horários de pico (7h30-9h30 / 17h30-19h45) e madrugadas de fim-de-semana.

### 💾 Persistência Offline-First & Conta
- **Histórico de Viagens**: Gravação detalhada de cada corrida pesquisada/solicitada com recibo discriminado (Tarifa base, km, tempo, taxa e emissões de CO₂).
- **Locais Guardados**: Atalhos rápidos para `🏠 Casa`, `💼 Trabalho` e `🏋️ Ginásio`.
- **Métodos de Pagamento**: Gestão de Cartões, **MB WAY**, **Apple Pay / Google Pay** e Dinheiro.
- **Sistema de Cupons Promocionais**: Resgate de códigos como `VRUM10` (10% OFF), `ECOFREE` (5€ OFF) e `BEMVINDO` (3€ OFF).
- **Autenticação Firebase**: Registo, login por email, recuperação de palavra-passe e **Modo Convidado (Demo)** para acesso instantâneo.

---

## 🛠️ Stack Tecnológico

| Camada | Tecnologia |
|---|---|
| **Core Framework** | React Native 0.81.5 / Expo SDK 54 |
| **Linguagem** | TypeScript 5.9 (Strict Type Checking) |
| **Roteamento & Mapas** | OpenStreetMap OSRM API / Google Maps JavaScript API / React Native Maps |
| **Geocodificação** | OpenStreetMap Photon API / Google Places API |
| **Meteorologia** | Open-Meteo Forecast API (Sem chave / Open Data) |
| **Autenticação & Nuvem** | Firebase Auth / Firebase Firestore / Firebase Hosting |
| **Persistência Local** | `@react-native-async-storage/async-storage` |
| **Navegação** | React Navigation v7 (Stack & Bottom Tabs) |
| **Estilos & Tema** | Sistema de Design Unificado (`src/utils/theme.ts`) |

---

## 🚀 Como Executar Localmente

### 1. Clonar o Repositório
```bash
git clone https://github.com/willan23/Vrum.git
cd Vrum
```

### 2. Instalar Dependências
```bash
npm install
```

### 3. Configurar Variáveis de Ambiente (Opcional)
```bash
cp .env.example .env
```
> **Nota**: O sistema funciona 100% mesmo sem chaves de API, usando o motor de dados abertos OpenStreetMap e Open-Meteo.

### 4. Iniciar Servidores de Desenvolvimento
```bash
# Executar versão Web no navegador
npm run web

# Executar no emulador ou dispositivo Android
npm run android

# Executar no simulador ou dispositivo iOS
npm run ios
```

---

## 📦 Builds de Produção e Deploy

### Web (Firebase Hosting)
```bash
# Compilar bundle de produção
npx expo export --platform web

# Publicar no Firebase Hosting
npx firebase-tools deploy --only hosting
```

### Mobile (EAS Cloud Build)
```bash
# Gerar APK de testes para Android
npx eas-cli build --platform android --profile preview

# Gerar AAB de produção para a Google Play Store
npx eas-cli build --platform android --profile production

# Gerar IPA para Apple App Store / TestFlight
npx eas-cli build --platform ios --profile production
```

---

## 📂 Estrutura do Projeto

```
Vrum/
├── assets/                  # Ícones, splash screens e logotipos
├── docs/                    # Documentação técnica e arquitetural
│   ├── ARCHITECTURE.md      # Arquitetura detalhada do sistema
│   ├── AUDITORIA_E_DADOS.md # Auditoria de realidade e APIs
│   ├── API_REFERENCE.md     # Referência das classes e serviços
│   ├── DEPLOY_E_PRODUCAO.md # Guia passo a passo de deploy
│   ├── SETUP_E_DEPLOY.md    # Configuração e inicialização
│   ├── PRIVACY_POLICY.md    # Política de Privacidade
│   └── TERMS_OF_USE.md      # Termos de Utilização
├── src/
│   ├── components/          # Componentes reutilizáveis (RideCard, AppMap, etc.)
│   ├── config/              # Configuração do Firebase e ambiente
│   ├── navigation/          # Navegação Stack e Tabs
│   ├── screens/             # Telas da aplicação (Home, Results, Route, etc.)
│   ├── services/            # Serviços de Rota, Preço, Geocodificação e Armazenamento
│   ├── types/               # Interfaces e definições de tipos TypeScript
│   └── utils/               # Sistema de design tokens e cores
├── app.json                 # Manifesto de configuração Expo
├── eas.json                 # Perfis de compilação EAS
├── firebase.json            # Configuração do Firebase Hosting
└── package.json             # Dependências e scripts npm
```

---

## 📄 Licença

Este projeto está sob a licença [MIT](LICENSE).

Desenvolvido com foco em alta performance, sustentabilidade urbana e transparência de mobilidade.
