# 🧪 Script de Testes - Vrum

Write-Host "🚗 Vrum - Script de Testes Automatizados" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

# Cores para output
function Write-Success { param($msg) Write-Host "✅ $msg" -ForegroundColor Green }
function Write-Error { param($msg) Write-Host "❌ $msg" -ForegroundColor Red }
function Write-Warning { param($msg) Write-Host "⚠️  $msg" -ForegroundColor Yellow }
function Write-Info { param($msg) Write-Host "ℹ️  $msg" -ForegroundColor Blue }

# Verificar se node_modules existe
Write-Info "Verificando dependências..."
if (-not (Test-Path "node_modules")) {
    Write-Warning "node_modules não encontrado. Instalando dependências..."
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Falha ao instalar dependências"
        exit 1
    }
    Write-Success "Dependências instaladas"
} else {
    Write-Success "Dependências OK"
}

# Verificar arquivo .env
Write-Info "Verificando configuração..."
if (-not (Test-Path ".env")) {
    Write-Warning ".env não encontrado"
    Write-Info "Criando .env a partir de .env.example..."
    Copy-Item ".env.example" ".env"
    Write-Warning "Por favor, configure suas API keys em .env"
} else {
    Write-Success "Arquivo .env encontrado"
}

# Verificar estrutura de arquivos
Write-Info "Verificando estrutura de arquivos..."
$requiredFiles = @(
    "src/screens/HomeScreen.tsx",
    "src/screens/RouteInputScreen.tsx",
    "src/screens/ResultsScreen.tsx",
    "src/services/DistanceService.ts",
    "src/services/PricingService.ts",
    "src/services/RideService.ts",
    "src/components/ErrorBoundary.tsx",
    "App.tsx",
    "app.json"
)

$allFilesExist = $true
foreach ($file in $requiredFiles) {
    if (Test-Path $file) {
        Write-Success "$file"
    } else {
        Write-Error "$file não encontrado"
        $allFilesExist = $false
    }
}

if (-not $allFilesExist) {
    Write-Error "Alguns arquivos estão faltando. Verifique a estrutura do projeto."
    exit 1
}

Write-Success "Estrutura de arquivos OK"
Write-Host ""

# Menu de opções
Write-Host "Escolha o tipo de teste:" -ForegroundColor Cyan
Write-Host "1. Testar Web (npm run web)" -ForegroundColor White
Write-Host "2. Testar Android (npm run android)" -ForegroundColor White
Write-Host "3. Testar iOS (npm run ios)" -ForegroundColor White
Write-Host "4. Limpar cache e reinstalar" -ForegroundColor White
Write-Host "5. Verificar apenas (sem executar)" -ForegroundColor White
Write-Host "0. Sair" -ForegroundColor White
Write-Host ""

$choice = Read-Host "Digite sua escolha (0-5)"

switch ($choice) {
    "1" {
        Write-Info "Iniciando servidor web..."
        Write-Warning "Pressione Ctrl+C para parar o servidor"
        npm run web
    }
    "2" {
        Write-Info "Iniciando build Android..."
        Write-Warning "Certifique-se de que o emulador Android está rodando"
        Write-Warning "Ou conecte um dispositivo via USB"
        npm run android
    }
    "3" {
        Write-Info "Iniciando build iOS..."
        Write-Warning "Certifique-se de que o simulador iOS está disponível"
        npm run ios
    }
    "4" {
        Write-Info "Limpando cache..."
        Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue
        Remove-Item -Recurse -Force .expo -ErrorAction SilentlyContinue
        Write-Success "Cache limpo"
        
        Write-Info "Reinstalando dependências..."
        npm install
        if ($LASTEXITCODE -eq 0) {
            Write-Success "Dependências reinstaladas com sucesso"
        } else {
            Write-Error "Falha ao reinstalar dependências"
        }
    }
    "5" {
        Write-Success "Verificação completa!"
        Write-Info "Tudo pronto para desenvolvimento"
    }
    "0" {
        Write-Info "Saindo..."
        exit 0
    }
    default {
        Write-Error "Opção inválida"
        exit 1
    }
}

Write-Host ""
Write-Success "Script concluído!"
