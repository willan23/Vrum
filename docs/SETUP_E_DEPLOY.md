# 🚀 Guia de Setup, Testes e Deploy - Vrum

## 📋 Pré-requisitos

- Node.js 18+ instalado
- npm ou yarn
- Conta Google Cloud (para Google Maps API)
- Conta Expo (para builds)
- Conta Google Play Console (para publicação)

---

## 1️⃣ Setup Inicial

### 1.1 Instalar Dependências

```bash
cd w:\Projetos\Vrum
npm install
```

### 1.2 Configurar Variáveis de Ambiente

```bash
# Copiar template
copy .env.example .env

# Editar .env e adicionar suas chaves
notepad .env
```

**Configurar no `.env`:**
```env
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=sua_chave_aqui
```

### 1.3 Obter Google Maps API Key

1. Acesse: https://console.cloud.google.com/
2. Crie um novo projeto ou selecione existente
3. Ative as APIs:
   - Maps JavaScript API
   - Distance Matrix API
   - Places API (New) - **IMPORTANTE: Use a nova versão**
   - Geocoding API
4. Crie credenciais → API Key
5. Configure restrições:
   - Android: Adicione SHA-1 do seu keystore
   - iOS: Adicione bundle identifier
   - Web: Adicione domínio

**⚠️ IMPORTANTE:** A API antiga `google.maps.places.Autocomplete` será descontinuada. Use `google.maps.places.PlacesAutocompleteElement`.

### 1.4 Configurar app.json

Edite `app.json` e substitua:
```json
{
  "android": {
    "config": {
      "googleMaps": {
        "apiKey": "SUA_CHAVE_AQUI"
      }
    }
  }
}
```

---

## 2️⃣ Testes Locais

### 2.1 Testar na Web

```bash
npm run web
```

Acesse: http://localhost:8081

**Checklist Web:**
- [ ] Página inicial carrega
- [ ] Botão "Para onde?" funciona
- [ ] Autocomplete funciona (se API configurada)
- [ ] Modo demo funciona
- [ ] Busca retorna resultados
- [ ] Cards de resultados exibem corretamente
- [ ] Filtros funcionam
- [ ] Ordenação funciona

### 2.2 Testar no Android (Emulador)

```bash
# Iniciar emulador Android
# Depois:
npm run android
```

**Checklist Android:**
- [ ] App instala sem erros
- [ ] Permissão de localização solicitada
- [ ] Localização atual funciona
- [ ] Modo demo funciona
- [ ] Inputs de origem/destino funcionam
- [ ] Busca retorna resultados
- [ ] Deep links funcionam (testar manualmente)

### 2.3 Testar no iOS (Simulador)

```bash
npm run ios
```

**Checklist iOS:**
- [ ] App instala sem erros
- [ ] Permissão de localização solicitada
- [ ] Localização atual funciona
- [ ] Modo demo funciona
- [ ] Inputs funcionam
- [ ] Busca retorna resultados

---

## 3️⃣ Testes de Deep Links

### 3.1 Testar Uber Deep Link

**Android (via adb):**
```bash
adb shell am start -a android.intent.action.VIEW -d "uber://?client_id=Vrum&action=setPickup&pickup[latitude]=38.7223&pickup[longitude]=-9.1393&dropoff[latitude]=38.7369&dropoff[longitude]=-9.1425"
```

**iOS (via xcrun):**
```bash
xcrun simctl openurl booted "uber://?client_id=Vrum&action=setPickup&pickup[latitude]=38.7223&pickup[longitude]=-9.1393&dropoff[latitude]=38.7369&dropoff[longitude]=-9.1425"
```

### 3.2 Testar Bolt Deep Link

**Android:**
```bash
adb shell am start -a android.intent.action.VIEW -d "bolt://riderequest?pickup_latitude=38.7223&pickup_longitude=-9.1393&destination_latitude=38.7369&destination_longitude=-9.1425"
```

**Checklist Deep Links:**
- [ ] Uber app abre (se instalado)
- [ ] Origem pré-preenchida
- [ ] Destino pré-preenchido
- [ ] Fallback funciona se app não instalado
- [ ] Bolt app abre (se instalado)

---

## 4️⃣ Validação de Preços

### 4.1 Comparar com Apps Reais

Teste 10-20 rotas e compare:

| Rota | Vrum (€) | Uber Real (€) | Diferença (%) |
|------|----------|---------------|---------------|
| Aeroporto → Comércio | 12.50 | 12.80 | -2.3% |
| ... | ... | ... | ... |

**Meta:** Diferença média < 5%

### 4.2 Ajustar Fórmulas (se necessário)

Edite `src/services/PricingService.ts`:
```typescript
// Ajustar taxas base, por km, por minuto
```

---

## 5️⃣ Build para Produção

### 5.1 Instalar EAS CLI

```bash
npm install -g eas-cli
```

### 5.2 Login no Expo

```bash
eas login
```

### 5.3 Configurar EAS

```bash
eas build:configure
```

Isso cria `eas.json`:
```json
{
  "build": {
    "production": {
      "android": {
        "buildType": "apk"
      }
    },
    "preview": {
      "android": {
        "buildType": "apk"
      }
    }
  }
}
```

### 5.4 Build Android APK

```bash
# Build de produção
eas build --platform android --profile production

# Ou build de preview (mais rápido)
eas build --platform android --profile preview
```

**Tempo estimado:** 10-20 minutos

**Output:** Link para download do APK

### 5.5 Build Android AAB (para Play Store)

```bash
eas build --platform android --profile production
```

Edite `eas.json`:
```json
{
  "build": {
    "production": {
      "android": {
        "buildType": "app-bundle"
      }
    }
  }
}
```

---

## 6️⃣ Publicação no Google Play Store

### 6.1 Criar Conta Google Play Console

1. Acesse: https://play.google.com/console
2. Pague taxa única de $25 USD
3. Crie conta de desenvolvedor

### 6.2 Criar Novo App

1. "Criar app"
2. Nome: **Vrum**
3. Idioma padrão: **Português (Portugal)**
4. Tipo: **App**
5. Gratuito/Pago: **Gratuito**

### 6.3 Preencher Informações

**Detalhes do App:**
- **Nome:** Vrum - Comparador de Boleias
- **Descrição curta:**
  ```
  Compare preços de Uber, Bolt e scooters em segundos. Economize e escolha a opção mais sustentável!
  ```
- **Descrição completa:**
  ```
  🚗 Vrum - O Comparador Inteligente de Boleias

  Cansado de abrir vários apps para comparar preços? O Vrum faz isso por você!

  ✨ FUNCIONALIDADES:
  • Compare preços de Uber, Bolt e scooters
  • Veja estimativas de tempo e custo
  • Escolha opções mais sustentáveis (CO₂)
  • Abra o app nativo com um toque
  • Filtros: Green, Acessível, Scooter

  🌱 SUSTENTABILIDADE:
  Veja as emissões de CO₂ de cada opção e escolha a mais eco-friendly!

  💰 ECONOMIZE:
  Compare todos os serviços e escolha o mais barato.

  ⚡ RÁPIDO E FÁCIL:
  1. Insira destino
  2. Veja preços
  3. Escolha e abra o app

  📱 PRIVACIDADE:
  Não armazenamos seus dados. Suas buscas são privadas.
  ```

**Screenshots:**
- Mínimo: 2 screenshots
- Recomendado: 4-8 screenshots
- Tamanho: 16:9 ou 9:16
- Resolução mínima: 320px

**Ícone:**
- 512x512 px
- PNG
- Fundo transparente ou colorido

**Feature Graphic:**
- 1024x500 px
- PNG ou JPEG

### 6.4 Classificação de Conteúdo

1. Preencher questionário
2. Categoria: **Transporte**
3. Classificação: **PEGI 3 / Livre**

### 6.5 Política de Privacidade

Crie um documento de política de privacidade:

```markdown
# Política de Privacidade - Vrum

Última atualização: [DATA]

## Dados Coletados
- Localização (apenas quando solicitado)
- Buscas de rotas (não armazenadas)

## Uso dos Dados
- Calcular distâncias e preços
- Melhorar experiência do usuário

## Compartilhamento
- Não compartilhamos dados com terceiros
- Deep links abrem apps nativos (Uber/Bolt)

## Seus Direitos
- Pode desativar localização a qualquer momento
- Dados não são armazenados permanentemente

## Contato
[SEU EMAIL]
```

Hospede em: GitHub Pages, Google Sites, ou seu site

### 6.6 Upload do AAB

1. "Produção" → "Criar nova versão"
2. Upload do arquivo `.aab`
3. Preencher "Notas da versão":
   ```
   🎉 Lançamento inicial do Vrum!
   
   • Compare preços de Uber, Bolt e scooters
   • Filtros por sustentabilidade
   • Interface rápida e intuitiva
   ```

### 6.7 Revisar e Publicar

1. Revisar todas as informações
2. "Enviar para revisão"
3. **Tempo de revisão:** 1-7 dias

---

## 7️⃣ Checklist Pré-Lançamento

### Técnico
- [ ] Todas as funcionalidades testadas
- [ ] Deep links funcionando
- [ ] Sem crashes
- [ ] Performance aceitável (<2s para resultados)
- [ ] Funciona offline (modo demo)
- [ ] Permissões configuradas
- [ ] API keys configuradas

### Conteúdo
- [ ] Screenshots criados (4-8)
- [ ] Ícone criado (512x512)
- [ ] Feature graphic criado (1024x500)
- [ ] Descrições escritas (PT e EN)
- [ ] Política de privacidade publicada
- [ ] Termos de uso (opcional)

### Legal
- [ ] Política de privacidade
- [ ] Compliance com GDPR (se aplicável)
- [ ] Termos de uso Uber/Bolt verificados
- [ ] Disclaimers sobre preços estimados

### Marketing
- [ ] Landing page (opcional)
- [ ] Redes sociais (opcional)
- [ ] Press kit (opcional)

---

## 8️⃣ Pós-Lançamento

### 8.1 Monitoramento

**Google Play Console:**
- Crashes e ANRs
- Avaliações e comentários
- Estatísticas de instalação

**Analytics (opcional):**
```bash
npm install firebase
```

### 8.2 Atualizações

**Processo:**
1. Fazer mudanças no código
2. Incrementar `versionCode` em `app.json`
3. Build novo AAB
4. Upload no Play Console
5. Publicar atualização

**Versionamento:**
- `1.0.0` → `1.0.1` (bugfix)
- `1.0.0` → `1.1.0` (features)
- `1.0.0` → `2.0.0` (breaking changes)

---

## 9️⃣ Comandos Úteis

```bash
# Desenvolvimento
npm start                    # Expo dev server
npm run web                  # Web dev
npm run android              # Android dev
npm run ios                  # iOS dev

# Build
eas build --platform android --profile production   # Build produção
eas build --platform android --profile preview       # Build preview
eas build --platform ios --profile production        # Build iOS

# Testes
npm test                     # Rodar testes (se configurado)
npm run lint                 # Lint code

# Limpeza
rm -rf node_modules          # Limpar node_modules
npm install                  # Reinstalar
expo start -c                # Limpar cache Expo
```

---

## 🆘 Troubleshooting

### Problema: Build falha

**Solução:**
```bash
# Limpar cache
expo start -c
rm -rf node_modules
npm install
```

### Problema: Google Maps não funciona

**Solução:**
1. Verificar API key em `.env`
2. Verificar APIs ativadas no Google Cloud
3. Verificar restrições da API key
4. Verificar billing ativado

### Problema: Deep links não funcionam

**Solução:**
1. Verificar apps instalados (Uber/Bolt)
2. Testar com adb/xcrun
3. Verificar formato do deep link
4. Adicionar fallback para web

### Problema: Permissão de localização negada

**Solução:**
1. Verificar `app.json` → `permissions`
2. Solicitar permissão no código
3. Testar em dispositivo real (não emulador)

---

## 📊 Métricas de Sucesso

### Semana 1
- 🎯 50+ downloads
- 🎯 10+ buscas realizadas
- 🎯 <5 crashes

### Mês 1
- 🎯 500+ downloads
- 🎯 100+ usuários ativos
- 🎯 Avaliação média >4.0

### Mês 3
- 🎯 2000+ downloads
- 🎯 500+ MAU
- 🎯 50+ reviews positivos

---

## 📞 Suporte

**Documentação:**
- Expo: https://docs.expo.dev/
- Google Maps: https://developers.google.com/maps
- Play Console: https://support.google.com/googleplay/android-developer

**Comunidade:**
- Expo Discord: https://chat.expo.dev/
- Stack Overflow: Tag `expo` ou `react-native`

---

**Boa sorte com o lançamento! 🚀**
