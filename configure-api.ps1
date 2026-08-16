# Script para adicionar Google Maps API Key ao .env

param(
    [string]$apiKey = ""
)

if ([string]::IsNullOrWhiteSpace($apiKey)) {
    $apiKey = Read-Host "Introduza a sua Google Maps API Key"
}

if ([string]::IsNullOrWhiteSpace($apiKey)) {
    Write-Host "❌ Nenhuma chave fornecida. Operação cancelada." -ForegroundColor Red
    exit 1
}

$envFile = ".env"

Write-Host "🔑 Configurando Google Maps API Key..." -ForegroundColor Cyan

# Verificar se arquivo .env existe
if (-not (Test-Path $envFile)) {
    Write-Host "Criando .env a partir de .env.example..." -ForegroundColor Yellow
    Copy-Item ".env.example" $envFile
}

# Ler conteúdo atual
$content = Get-Content $envFile -Raw

# Verificar se já existe uma chave configurada
if ($content -match "EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=.+") {
    Write-Host "Substituindo chave no .env..." -ForegroundColor Yellow
    $content = $content -replace "EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=.+", "EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=$apiKey"
}
else {
    Write-Host "➕ Adicionando API Key ao .env..." -ForegroundColor Green
    if (-not $content.EndsWith("`n")) {
        $content += "`n"
    }
    $content += "EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=$apiKey`n"
}

# Salvar arquivo
Set-Content -Path $envFile -Value $content -NoNewline

Write-Host "✅ API Key configurada com sucesso no arquivo local .env!" -ForegroundColor Green
Write-Host "⚡ Próximo passo: Reinicie o app para aplicar as mudanças ('npm run web')" -ForegroundColor Yellow
