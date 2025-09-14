# Script para executar testes com cobertura de código
# Executa testes unitários e de integração e gera relatórios de cobertura

Write-Host "Iniciando execução de testes com cobertura de código..." -ForegroundColor Green

# Limpar resultados anteriores
if (Test-Path "TestResults") {
    Remove-Item -Recurse -Force "TestResults"
}
if (Test-Path "CoverageReports") {
    Remove-Item -Recurse -Force "CoverageReports"
}

# Criar diretórios
New-Item -ItemType Directory -Force -Path "TestResults"
New-Item -ItemType Directory -Force -Path "CoverageReports"

Write-Host "Executando testes unitários..." -ForegroundColor Yellow

# Executar testes unitários com cobertura
dotnet test e-Estoque-API.UnitTest\e-Estoque-API.UnitTest.csproj `
    --collect:"XPlat Code Coverage" `
    --results-directory TestResults\UnitTests `
    --logger "trx;LogFileName=unittests.trx" `
    /p:CollectCoverage=true `
    /p:CoverletOutputFormat=cobertura `
    /p:CoverletOutput=..\..\TestResults\UnitTests\coverage.cobertura.xml `
    '/p:Exclude="[*]*.Migrations.*"'

if ($LASTEXITCODE -ne 0) {
    Write-Host "Falha nos testes unitários!" -ForegroundColor Red
    exit 1
}

Write-Host "Executando testes de integração..." -ForegroundColor Yellow

# Executar testes de integração com cobertura
dotnet test e-Estoque-API.IntegrationTest\e-Estoque-API.IntegrationTest.csproj `
    --collect:"XPlat Code Coverage" `
    --results-directory TestResults\IntegrationTests `
    --logger "trx;LogFileName=integrationtests.trx" `
    /p:CollectCoverage=true `
    /p:CoverletOutputFormat=cobertura `
    /p:CoverletOutput=..\..\TestResults\IntegrationTests\coverage.cobertura.xml `
    '/p:Exclude="[*]*.Migrations.*"'

if ($LASTEXITCODE -ne 0) {
    Write-Host "Falha nos testes de integração!" -ForegroundColor Red
    exit 1
}

Write-Host "Gerando relatório de cobertura consolidado..." -ForegroundColor Yellow

# Encontrar arquivos de cobertura
$coverageFiles = Get-ChildItem -Path "TestResults" -Filter "coverage.cobertura.xml" -Recurse
$coverageFilePaths = $coverageFiles | ForEach-Object { $_.FullName }

if ($coverageFilePaths.Count -eq 0) {
    Write-Host "Nenhum arquivo de cobertura encontrado!" -ForegroundColor Red
    exit 1
}

# Gerar relatório HTML usando ReportGenerator
$reportGeneratorPath = (Get-ChildItem -Path "$env:USERPROFILE\.nuget\packages\reportgenerator" -Filter "ReportGenerator.exe" -Recurse | Select-Object -First 1).FullName

if (-not $reportGeneratorPath) {
    Write-Host "ReportGenerator não encontrado. Instalando globalmente..." -ForegroundColor Yellow
    dotnet tool install --global dotnet-reportgenerator-globaltool
    $reportGeneratorPath = "reportgenerator"
}

# Executar ReportGenerator
$coverageFileList = $coverageFilePaths -join ";"
& $reportGeneratorPath `
    "-reports:$coverageFileList" `
    "-targetdir:CoverageReports" `
    "-reporttypes:Html;Badges;TextSummary" `
    "-title:e-Estoque API - Relatório de Cobertura" `
    "-tag:$(Get-Date -Format 'yyyy-MM-dd_HH-mm-ss')"

if ($LASTEXITCODE -ne 0) {
    Write-Host "Falha na geração do relatório!" -ForegroundColor Red
    exit 1
}

Write-Host "Relatórios gerados com sucesso!" -ForegroundColor Green
Write-Host "Relatório HTML: CoverageReports\index.html" -ForegroundColor Cyan
Write-Host "Resumo de cobertura:" -ForegroundColor Cyan

# Exibir resumo de cobertura
if (Test-Path "CoverageReports\Summary.txt") {
    Get-Content "CoverageReports\Summary.txt"
}

Write-Host "Execução concluída!" -ForegroundColor Green