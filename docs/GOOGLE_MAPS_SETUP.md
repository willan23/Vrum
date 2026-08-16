# Configuração da API do Google Maps

## Como Obter uma API Key do Google Maps

1. **Acesse o Google Cloud Console**
   - Vá para: https://console.cloud.google.com/

2. **Crie um Novo Projeto** (ou selecione um existente)
   - Clique em "Select a project" → "New Project"
   - Dê um nome ao projeto (ex: "Vrum")
   - Clique em "Create"

3. **Ative as APIs Necessárias**
   - No menu lateral, vá em "APIs & Services" → "Library"
   - Procure e ative as seguintes APIs:
     - ✅ **Distance Matrix API** (para cálculo de distância)
     - ✅ **Places API** (para autocompletar endereços)
     - ✅ **Maps SDK for Android** (se for usar no Android)
     - ✅ **Maps SDK for iOS** (se for usar no iOS)
     - ✅ **Maps JavaScript API** (se for usar na web)

4. **Crie uma API Key**
   - Vá em "APIs & Services" → "Credentials"
   - Clique em "Create Credentials" → "API Key"
   - Copie a API Key gerada

5. **Restrinja a API Key (Recomendado)**
   - Clique na API Key criada para editá-la
   - Em "Application restrictions":
     - Para desenvolvimento: Deixe "None"
     - Para produção: Configure restrições por IP ou app
   - Em "API restrictions":
     - Selecione "Restrict key"
     - Marque apenas as APIs que você ativou acima
   - Clique em "Save"

## Configuração no Projeto

### Opção 1: Usando Variáveis de Ambiente (Recomendado)

1. Crie um arquivo `.env` na raiz do projeto:
```bash
GOOGLE_MAPS_API_KEY=SUA_API_KEY_AQUI
```

2. Adicione `.env` ao `.gitignore` (já deve estar)

3. Instale o pacote para ler variáveis de ambiente:
```bash
npm install react-native-dotenv
```

### Opção 2: Configuração Direta (Apenas para Testes)

Edite o arquivo `src/services/DistanceService.ts` e substitua:
```typescript
this.apiKey = apiKey || 'YOUR_GOOGLE_MAPS_API_KEY';
```

Por:
```typescript
this.apiKey = apiKey || 'SUA_API_KEY_AQUI';
```

⚠️ **ATENÇÃO**: Nunca faça commit da API Key no código!

## Alternativas GRATUITAS (Sem API Key)

Se não quiser usar o Google Maps, o app já funciona com a **fórmula de Haversine** como fallback, que calcula distância aproximada sem precisar de API.

### Outras Opções Gratuitas:

1. **Mapbox** (50.000 requisições/mês grátis)
   - https://www.mapbox.com/
   - Mais generoso que o Google Maps

2. **OpenStreetMap + OSRM** (100% gratuito)
   - https://project-osrm.org/
   - Sem limites, mas você precisa hospedar o servidor

3. **HERE Maps** (250.000 transações/mês grátis)
   - https://developer.here.com/

## Custos do Google Maps

- **Grátis**: $200 de crédito mensal (≈ 40.000 requisições)
- **Distance Matrix API**: $5 por 1.000 requisições (após crédito grátis)

Para um MVP, o tier gratuito é mais que suficiente!

## Testando a Configuração

Após configurar a API Key, teste executando:

```bash
npm start
```

E use o app para calcular uma rota. Verifique o console para mensagens de erro relacionadas à API.

## Troubleshooting

### Erro: "REQUEST_DENIED"
- A API não está ativada no Google Cloud Console
- Solução: Ative a Distance Matrix API

### Erro: "OVER_QUERY_LIMIT"
- Você excedeu o limite gratuito
- Solução: Configure billing ou use o fallback Haversine

### Erro: "INVALID_REQUEST"
- Coordenadas inválidas
- Solução: Verifique se latitude/longitude estão corretas

## Modo de Desenvolvimento (Sem API)

O app **já funciona sem API Key** usando estimativas baseadas na fórmula de Haversine. Os preços serão aproximados mas funcionais para demonstração.
