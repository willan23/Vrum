# 🚀 Guia de Deploy e Produção - Vrum

Este guia fornece os procedimentos passo a passo para compilar, publicar e manter o **Vrum** em produção nos canais **Web (Firebase Hosting)** e **Mobile (Google Play & Apple App Store)**.

---

## 🌐 1. Deploy da Aplicação Web (Firebase Hosting)

### Pré-requisitos
- Node.js 18+ instalado
- Firebase CLI (`firebase-tools`) instalado

### Passo a Passo

```bash
# 1. Instalar dependências do projeto
npm install

# 2. Executar compilação otimizada para Web
npx expo export --platform web

# 3. Publicar os arquivos da pasta 'dist' no Firebase Hosting
npx firebase-tools deploy --only hosting
```

### URL Ativa
- 🔗 **Ambiente de Produção**: *Definido após a criação do projeto Firebase próprio do Vrum (ex: `https://vrum-app.web.app`)*

---

## 📱 2. Compilação Mobile (EAS Build)

O projeto utiliza o **Expo Application Services (EAS)** para compilação automatizada na nuvem.

### 2.1 Configuração Inicial do EAS
```bash
# 1. Instalar o EAS CLI globalmente
npm install -g eas-cli

# 2. Realizar login na sua conta Expo
eas login
```

### 2.2 Gerar APK de Demonstração (Android)
Ideal para testes rápidos em smartphones sem necessidade da Google Play Console:
```bash
npx eas-cli build --platform android --profile preview
```
*Após a conclusão (10-15 min), o terminal fornecerá um link com QR code para download direto do `.apk`.*

### 2.3 Gerar Pacote de Produção para a Google Play Store (Android AAB)
```bash
npx eas-cli build --platform android --profile production
```
*Gera o arquivo `.aab` (Android App Bundle) otimizado com árvore de arquiteturas (arm64-v8a, armeabi-v7a, x86_64).*

### 2.4 Gerar Pacote para Apple App Store / TestFlight (iOS)
```bash
npx eas-cli build --platform ios --profile production
```

---

## 🏬 3. Publicação nas Lojas de Aplicativos

### 3.1 Google Play Console
1. Acesse [Google Play Console](https://play.google.com/console).
2. Selecione o app **Vrum** (`com.vrum.app`).
3. Vá em **Produção** ➔ **Criar nova versão**.
4. Faça o upload do arquivo `.aab` gerado pelo EAS.
5. Preencha as notas de lançamento e envie para revisão.

### 3.2 Apple App Store Connect
1. Acesse [App Store Connect](https://appstoreconnect.apple.com/).
2. Crie uma nova versão para o identificador `com.vrum.app`.
3. Selecione a build enviada via EAS/TestFlight.
4. Preencha as capturas de ecrã e submeta para análise da Apple.
