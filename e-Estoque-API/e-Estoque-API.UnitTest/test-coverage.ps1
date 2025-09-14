param(
    [string]$Filter = "",
    [switch]$GenerateReport = $false,
    [string]$OutputDir = "TestResults"
)

Write-Host "Executando Testes Unitarios - e-Estoque-API" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# Limpar resultados anteriores
if (Test-Path $OutputDir) {
    Remove-Item $OutputDir -Recurse -Force
    Write-Host "Limpando resultados anteriores..." -ForegroundColor Yellow
}

# Construir comando de teste
$testCommand = "dotnet test"

if ($Filter -ne "") {
    $testCommand += " --filter '$Filter'"
    Write-Host "Filtro aplicado: $Filter" -ForegroundColor Green
}

# Adicionar cobertura de codigo
$testCommand += " --collect:'XPlat Code Coverage' --results-directory ./$OutputDir"

Write-Host "Executando: $testCommand" -ForegroundColor Blue
Write-Host ""

# Executar testes
$startTime = Get-Date
Invoke-Expression $testCommand
$testResult = $LASTEXITCODE
$endTime = Get-Date
$duration = ($endTime - $startTime).TotalSeconds

Write-Host ""

# Verificar resultado dos testes
if ($testResult -eq 0) {
    Write-Host "Testes executados com sucesso!" -ForegroundColor Green
    Write-Host "Tempo de execucao: $($duration.ToString('F2'))s" -ForegroundColor Green
    
    Write-Host ""
    Write-Host "Resumo dos Resultados:" -ForegroundColor Cyan
    Write-Host "=====================" -ForegroundColor Cyan
    
    # Buscar arquivo de cobertura
    $coverageFiles = Get-ChildItem -Path $OutputDir -Filter "coverage.cobertura.xml" -Recurse -ErrorAction SilentlyContinue
    
    if ($coverageFiles -and $coverageFiles.Count -gt 0) {
        $coverageFile = $coverageFiles[0]
        [xml]$coverage = Get-Content $coverageFile.FullName -ErrorAction SilentlyContinue
        
        if ($coverage) {
            $lineRate = [math]::Round([double]$coverage.coverage.'line-rate' * 100, 2)
            $branchRate = [math]::Round([double]$coverage.coverage.'branch-rate' * 100, 2)
            
            Write-Host "Cobertura de Linhas: $lineRate%" -ForegroundColor Green
            Write-Host "Cobertura de Branches: $branchRate%" -ForegroundColor Green
        } else {
            Write-Host "Erro ao ler arquivo de cobertura" -ForegroundColor Yellow
        }
    } else {
        Write-Host "Arquivo de cobertura nao encontrado" -ForegroundColor Yellow
    }
    
    # Gerar relatorio se solicitado
    if ($GenerateReport -and $coverageFiles -and $coverageFiles.Count -gt 0) {
        Write-Host ""
        Write-Host "Gerando relatorio de cobertura..." -ForegroundColor Cyan
        
        $reportDir = "$OutputDir/coverage-report"
        $reportGeneratorCmd = Get-Command "reportgenerator" -ErrorAction SilentlyContinue
        
        if ($reportGeneratorCmd) {
            & reportgenerator "-reports:$($coverageFiles[0].FullName)" "-targetdir:$reportDir" "-reporttypes:Html;Badges"
            
            if ($LASTEXITCODE -eq 0) {
                Write-Host "Relatorio gerado em: $reportDir" -ForegroundColor Green
                Write-Host "Abra o arquivo: $reportDir/index.html" -ForegroundColor Cyan
            } else {
                Write-Host "Erro ao gerar relatorio" -ForegroundColor Red
            }
        } else {
            Write-Host "ReportGenerator nao encontrado. Instale com:" -ForegroundColor Yellow
            Write-Host "dotnet tool install -g dotnet-reportgenerator-globaltool" -ForegroundColor Yellow
        }
    }
} else {
    Write-Host "Falha na execucao dos testes!" -ForegroundColor Red
    Write-Host "Tempo de execucao: $($duration.ToString('F2'))s" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Comandos Uteis:" -ForegroundColor Cyan
Write-Host "===============" -ForegroundColor Cyan
Write-Host "# Executar todos os testes:" -ForegroundColor Gray
Write-Host ".\test-coverage.ps1" -ForegroundColor White
Write-Host ""
Write-Host "# Executar com relatorio:" -ForegroundColor Gray  
Write-Host ".\test-coverage.ps1 -GenerateReport" -ForegroundColor White
Write-Host ""
Write-Host "# Filtrar por categoria:" -ForegroundColor Gray
Write-Host ".\test-coverage.ps1 -Filter 'Category=Customers'" -ForegroundColor White
Write-Host ""
Write-Host "# Filtrar por nome:" -ForegroundColor Gray
Write-Host ".\test-coverage.ps1 -Filter 'FullyQualifiedName~Customer'" -ForegroundColor White
Write-Host ""