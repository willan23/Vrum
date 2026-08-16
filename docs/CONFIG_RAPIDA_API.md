# 🔑 Configuração Rápida - Google Maps API

## ⚡ Setup Rápido (5 minutos)

### 1. Criar/Copiar .env

```bash
# Copiar template
copy .env.example .env
```

### 2. Obter API Key 

1. Acesse: https://console.cloud.google.com/
2. Crie projeto ou selecione existente
3. Vá em: **APIs & Services** → **Credentials**
4. Clique: **Create Credentials** → **API Key**
5. Copie a chave gerada

### 3. Ativar APIs Necessárias

No Google Cloud Console, ative:
- ✅ **Places API (New)** - Para autocomplete
- ✅ **Distance Matrix API** - Para cálculo de distância
- ✅ **Geocoding API** - Para endereços
- ✅ **Maps JavaScript API** - Para web

**Link direto:** https://console.cloud.google.com/apis/library

### 4. Configurar Billing

⚠️ **IMPORTANTE:** Billing precisa estar ativado (mesmo no free tier)

1. Vá em: **Billing** → **Link a billing account**
2. Crie conta de billing (cartão necessário)
3. **Custo estimado:** $0-5/mês para uso inicial
4. **Free tier:** $200 créditos/mês

### 5. Adicionar ao .env

Edite o arquivo `.env`:

```env
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=SUA_CHAVE_AQUI
```

**Exemplo:**
```env
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSy...SUA_CHAVE_AQUI
```

### 6. Reiniciar App

```bash
# Parar servidor (Ctrl+C)
# Reiniciar
npm start
```

---

## 🧪 Testar

1. Abra o app
2. Vá para "Para onde vais?"
3. Digite um endereço real
4. Deve aparecer autocomplete do Google

**Se não funcionar:**
- Verifique se API key está correta
- Verifique se APIs estão ativadas
- Verifique se billing está ativado
- Veja console para erros

---

## 🎯 Modo Híbrido (Atual)

O app agora funciona em **dois modos**:

### ✅ Com API Key (Produção)
- Autocomplete real do Google Places
- Qualquer endereço em Portugal
- Maior precisão de distância
- **Modo demo disponível** como atalho

### ✅ Sem API Key (Desenvolvimento)
- Apenas modo demo
- 4 locais pré-definidos
- Cálculo de distância Haversine
- **Funciona offline**

---

## 💰 Custos Estimados

### Free Tier (Primeiros 90 dias)
- $300 créditos grátis
- Suficiente para ~10.000 buscas

### Após Free Tier
- **Places Autocomplete:** $2.83 por 1000 requests
- **Distance Matrix:** $5.00 por 1000 requests
- **Geocoding:** $5.00 por 1000 requests

**Exemplo:** 1000 buscas/mês = ~$10-15/mês

---

## 🔒 Segurança (Opcional)

### Restringir API Key

1. No Google Cloud Console
2. Vá em: **Credentials** → Sua API Key
3. **Application restrictions:**
   - Android: Adicione SHA-1 fingerprint
   - iOS: Adicione bundle identifier
   - Web: Adicione domínio

**Obter SHA-1 (Android):**
```bash
keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android
```

---

## ⚠️ Migração da API Antiga

**IMPORTANTE:** A API antiga `google.maps.places.Autocomplete` será descontinuada.

### Status Atual
- ✅ Usando `react-native-google-places-autocomplete`
- ✅ Compatível com Places API (New)
- ⏳ 12 meses de aviso antes da descontinuação

### Ação Necessária
- Nenhuma por enquanto
- Monitorar avisos do Google
- Migrar quando necessário

**Referência:** https://developers.google.com/maps/documentation/javascript/places-migration

---

## 🆘 Troubleshooting

### Problema: "API key not valid"
**Solução:**
1. Verifique se API key está correta em `.env`
2. Verifique se Places API está ativada
3. Aguarde 5 minutos (propagação)

### Problema: "Billing not enabled"
**Solução:**
1. Ative billing no Google Cloud Console
2. Adicione cartão de crédito
3. Aguarde 5-10 minutos

### Problema: Autocomplete não aparece
**Solução:**
1. Verifique console para erros
2. Verifique se `EXPO_PUBLIC_` está no nome da variável
3. Reinicie o app completamente

### Problema: "Request denied"
**Solução:**
1. Verifique restrições da API key
2. Remova restrições temporariamente para testar
3. Configure restrições corretas depois

---

## 📝 Checklist de Configuração

- [ ] Projeto criado no Google Cloud
- [ ] API key gerada
- [ ] Places API (New) ativada
- [ ] Distance Matrix API ativada
- [ ] Geocoding API ativada
- [ ] Billing ativado
- [ ] API key adicionada ao .env
- [ ] App reiniciado
- [ ] Autocomplete testado
- [ ] Busca testada

---

## 🎓 Próximos Passos

Após configurar:
1. Testar autocomplete com endereços reais
2. Comparar precisão: API vs Haversine
3. Monitorar uso no Google Cloud Console
4. Configurar alertas de billing (opcional)

---

**Tempo total:** ~5-10 minutos  
**Dificuldade:** Fácil  
**Custo inicial:** $0 (free tier)
