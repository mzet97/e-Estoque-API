# PowerShell Script para Execução Local de Testes K6
# Objetivo: Facilitar execução de testes de carga em ambiente local

param(
    [Parameter(Mandatory=$false)]
    [ValidateSet('smoke', 'load', 'stress', 'spike')]
    [string]$TestType = 'smoke',
    
    [Parameter(Mandatory=$false)]
    [ValidateSet('development', 'staging', 'production')]
    [string]$Environment = 'development',
    
    [Parameter(Mandatory=$false)]
    [string]$Duration = '',
    
    [Parameter(Mandatory=$false)]
    [int]$VirtualUsers = 0,
    
    [Parameter(Mandatory=$false)]
    [switch]$GenerateReport = $true,
    
    [Parameter(Mandatory=$false)]
    [switch]$OpenReport = $false,
    
    [Parameter(Mandatory=$false)]
    [switch]$Verbose = $false,
    
    [Parameter(Mandatory=$false)]
    [switch]$SkipHealthCheck = $false,
    
    [Parameter(Mandatory=$false)]
    [string]$OutputDir = '',
    
    [Parameter(Mandatory=$false)]
    [switch]$Help = $false
)

# Configurações
$K6_VERSION = '0.47.0'
$SCRIPT_DIR = Split-Path -Parent $MyInvocation.MyCommand.Path
$PROJECT_ROOT = Split-Path -Parent $SCRIPT_DIR
$REPORTS_DIR = Join-Path $PROJECT_ROOT 'reports'
$LOGS_DIR = Join-Path $PROJECT_ROOT 'logs'
$TESTS_DIR = Join-Path $PROJECT_ROOT 'tests'
$ENVIRONMENTS_DIR = Join-Path $PROJECT_ROOT 'environments'

# Cores para output
$Colors = @{
    Success = 'Green'
    Warning = 'Yellow'
    Error = 'Red'
    Info = 'Cyan'
    Header = 'Magenta'
}

function Write-ColorOutput {
    param(
        [string]$Message,
        [string]$Color = 'White'
    )
    Write-Host $Message -ForegroundColor $Colors[$Color]
}

function Show-Help {
    Write-ColorOutput "🚀 K6 Load Testing Script" -Color Header
    Write-ColorOutput "" 
    Write-ColorOutput "USAGE:" -Color Info
    Write-ColorOutput "  .\run-local.ps1 [OPTIONS]"
    Write-ColorOutput ""
    Write-ColorOutput "OPTIONS:" -Color Info
    Write-ColorOutput "  -TestType <smoke|load|stress|spike>  Tipo de teste (padrão: smoke)"
    Write-ColorOutput "  -Environment <dev|staging|prod>      Ambiente de teste (padrão: development)"
    Write-ColorOutput "  -Duration <string>                   Duração customizada (ex: '5m', '30s')"
    Write-ColorOutput "  -VirtualUsers <int>                  Número de usuários virtuais"
    Write-ColorOutput "  -GenerateReport                      Gerar relatório HTML (padrão: true)"
    Write-ColorOutput "  -OpenReport                          Abrir relatório no browser"
    Write-ColorOutput "  -Verbose                             Output detalhado"
    Write-ColorOutput "  -SkipHealthCheck                     Pular verificação de saúde"
    Write-ColorOutput "  -OutputDir <path>                    Diretório de saída customizado"
    Write-ColorOutput "  -Help                                Mostrar esta ajuda"
    Write-ColorOutput ""
    Write-ColorOutput "EXEMPLOS:" -Color Info
    Write-ColorOutput "  .\run-local.ps1 -TestType smoke -Environment development"
    Write-ColorOutput "  .\run-local.ps1 -TestType load -Duration '10m' -VirtualUsers 50"
    Write-ColorOutput "  .\run-local.ps1 -TestType stress -Environment staging -OpenReport"
    Write-ColorOutput ""
}

function Test-Prerequisites {
    Write-ColorOutput "🔍 Verificando pré-requisitos..." -Color Info
    
    # Verificar se K6 está instalado
    try {
        $k6Version = & k6 version 2>$null
        if ($LASTEXITCODE -eq 0) {
            Write-ColorOutput "✅ K6 encontrado: $k6Version" -Color Success
        } else {
            throw "K6 não encontrado"
        }
    } catch {
        Write-ColorOutput "❌ K6 não está instalado" -Color Error
        Write-ColorOutput "📦 Instalando K6..." -Color Info
        
        if (Get-Command winget -ErrorAction SilentlyContinue) {
            winget install k6
        } elseif (Get-Command choco -ErrorAction SilentlyContinue) {
            choco install k6
        } else {
            Write-ColorOutput "❌ Instale o K6 manualmente: https://k6.io/docs/getting-started/installation/" -Color Error
            return $false
        }
    }
    
    # Verificar Node.js para relatórios
    try {
        $nodeVersion = & node --version 2>$null
        if ($LASTEXITCODE -eq 0) {
            Write-ColorOutput "✅ Node.js encontrado: $nodeVersion" -Color Success
        } else {
            Write-ColorOutput "⚠️ Node.js não encontrado - relatórios HTML podem não funcionar" -Color Warning
        }
    } catch {
        Write-ColorOutput "⚠️ Node.js não encontrado - relatórios HTML podem não funcionar" -Color Warning
    }
    
    return $true
}

function Test-Configuration {
    Write-ColorOutput "🔧 Validando configuração..." -Color Info
    
    # Verificar arquivo de teste
    $testFile = Join-Path $TESTS_DIR "$TestType-test.js"
    if (-not (Test-Path $testFile)) {
        Write-ColorOutput "❌ Arquivo de teste não encontrado: $testFile" -Color Error
        return $false
    }
    Write-ColorOutput "✅ Arquivo de teste encontrado: $testFile" -Color Success
    
    # Verificar configuração de ambiente
    $envFile = Join-Path $ENVIRONMENTS_DIR "$Environment.js"
    if (-not (Test-Path $envFile)) {
        Write-ColorOutput "❌ Configuração de ambiente não encontrada: $envFile" -Color Error
        return $false
    }
    Write-ColorOutput "✅ Configuração de ambiente encontrada: $envFile" -Color Success
    
    # Validar sintaxe do script
    try {
        $inspectOutput = & k6 inspect $testFile 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-ColorOutput "✅ Sintaxe do script validada" -Color Success
        } else {
            Write-ColorOutput "❌ Erro na sintaxe do script: $inspectOutput" -Color Error
            return $false
        }
    } catch {
        Write-ColorOutput "❌ Erro ao validar sintaxe do script" -Color Error
        return $false
    }
    
    return $true
}

function Test-SystemHealth {
    if ($SkipHealthCheck) {
        Write-ColorOutput "⏭️ Pulando verificação de saúde do sistema" -Color Warning
        return $true
    }
    
    Write-ColorOutput "🏥 Verificando saúde do sistema..." -Color Info
    
    # Definir URL base
    $baseUrl = switch ($Environment) {
        'development' { 'http://localhost:8080' }
        'staging' { $env:STAGING_BASE_URL }
        'production' { $env:PRODUCTION_BASE_URL }
        default { 'http://localhost:8080' }
    }
    
    if (-not $baseUrl) {
        Write-ColorOutput "⚠️ URL base não definida para ambiente $Environment" -Color Warning
        return $true
    }
    
    try {
        Write-ColorOutput "🔗 Testando conectividade com $baseUrl" -Color Info
        
        $healthUrl = "$baseUrl/health"
        $response = Invoke-WebRequest -Uri $healthUrl -TimeoutSec 10 -ErrorAction Stop
        
        if ($response.StatusCode -eq 200) {
            Write-ColorOutput "✅ Sistema está saudável (HTTP $($response.StatusCode))" -Color Success
            
            # Medir tempo de resposta
            $stopwatch = [System.Diagnostics.Stopwatch]::StartNew()
            Invoke-WebRequest -Uri $healthUrl -TimeoutSec 5 -ErrorAction Stop | Out-Null
            $stopwatch.Stop()
            
            $responseTime = $stopwatch.ElapsedMilliseconds
            Write-ColorOutput "⏱️ Tempo de resposta: ${responseTime}ms" -Color Info
            
            if ($responseTime -gt 5000) {
                Write-ColorOutput "⚠️ Tempo de resposta alto: ${responseTime}ms" -Color Warning
            }
        } else {
            Write-ColorOutput "⚠️ Sistema respondeu com status $($response.StatusCode)" -Color Warning
        }
    } catch {
        Write-ColorOutput "❌ Falha na verificação de saúde: $($_.Exception.Message)" -Color Error
        
        $continue = Read-Host "Continuar mesmo assim? (y/N)"
        if ($continue -ne 'y' -and $continue -ne 'Y') {
            return $false
        }
    }
    
    return $true
}

function Invoke-LoadTest {
    Write-ColorOutput "🚀 Executando teste de carga: $TestType" -Color Header
    
    # Preparar diretórios
    if ($OutputDir) {
        $REPORTS_DIR = $OutputDir
        $LOGS_DIR = $OutputDir
    }
    
    New-Item -ItemType Directory -Force -Path $REPORTS_DIR | Out-Null
    New-Item -ItemType Directory -Force -Path $LOGS_DIR | Out-Null
    
    # Gerar timestamp para arquivos
    $timestamp = Get-Date -Format 'yyyyMMdd-HHmmss'
    $reportPrefix = Join-Path $REPORTS_DIR "report-$timestamp"
    $logFile = Join-Path $LOGS_DIR "test-execution-$timestamp.log"
    
    # Construir comando K6
    $k6Args = @(
        'run'
        '--env', "ENVIRONMENT=$Environment"
        '--out', "json=$reportPrefix.json"
        '--out', "csv=$reportPrefix.csv"
    )
    
    # Adicionar duração customizada
    if ($Duration) {
        $k6Args += '--duration', $Duration
    }
    
    # Adicionar usuários virtuais
    if ($VirtualUsers -gt 0) {
        $k6Args += '--vus', $VirtualUsers.ToString()
    }
    
    # Adicionar verbosidade
    if ($Verbose) {
        $k6Args += '--verbose'
    }
    
    # Adicionar arquivo de teste
    $testFile = Join-Path $TESTS_DIR "$TestType-test.js"
    $k6Args += $testFile
    
    Write-ColorOutput "📋 Comando: k6 $($k6Args -join ' ')" -Color Info
    Write-ColorOutput "📁 Relatórios serão salvos em: $REPORTS_DIR" -Color Info
    Write-ColorOutput "📄 Logs serão salvos em: $logFile" -Color Info
    Write-ColorOutput ""
    
    # Executar teste
    $startTime = Get-Date
    
    try {
        # Executar K6 e capturar output
        $process = Start-Process -FilePath 'k6' -ArgumentList $k6Args -NoNewWindow -PassThru -RedirectStandardOutput $logFile -RedirectStandardError "$logFile.err"
        
        Write-ColorOutput "⏳ Teste em execução... (PID: $($process.Id))" -Color Info
        Write-ColorOutput "💡 Pressione Ctrl+C para interromper" -Color Info
        
        # Aguardar conclusão com timeout
        $timeout = 30 * 60 # 30 minutos
        if (-not $process.WaitForExit($timeout * 1000)) {
            Write-ColorOutput "⏰ Teste interrompido por timeout ($timeout segundos)" -Color Warning
            $process.Kill()
            return $false
        }
        
        $exitCode = $process.ExitCode
        $endTime = Get-Date
        $duration = $endTime - $startTime
        
        Write-ColorOutput "⏱️ Duração total: $($duration.ToString('hh\:mm\:ss'))" -Color Info
        
        if ($exitCode -eq 0) {
            Write-ColorOutput "✅ Teste concluído com sucesso" -Color Success
        } else {
            Write-ColorOutput "❌ Teste falhou com código $exitCode" -Color Error
            
            # Mostrar erros se existirem
            $errorFile = "$logFile.err"
            if (Test-Path $errorFile) {
                $errors = Get-Content $errorFile
                if ($errors) {
                    Write-ColorOutput "📋 Erros encontrados:" -Color Error
                    $errors | ForEach-Object { Write-ColorOutput "  $_" -Color Error }
                }
            }
            return $false
        }
        
    } catch {
        Write-ColorOutput "💥 Erro durante execução: $($_.Exception.Message)" -Color Error
        return $false
    }
    
    # Analisar resultados
    if (Test-Path "$reportPrefix.json") {
        Analyze-Results "$reportPrefix.json"
    }
    
    # Gerar relatório HTML
    if ($GenerateReport -and (Get-Command node -ErrorAction SilentlyContinue)) {
        Generate-HtmlReport "$reportPrefix.json" "$reportPrefix.html"
        
        if ($OpenReport -and (Test-Path "$reportPrefix.html")) {
            Write-ColorOutput "🌐 Abrindo relatório no browser..." -Color Info
            Start-Process "$reportPrefix.html"
        }
    }
    
    return $true
}

function Analyze-Results {
    param([string]$JsonFile)
    
    Write-ColorOutput "🔍 Analisando resultados..." -Color Info
    
    try {
        $results = Get-Content $JsonFile | ConvertFrom-Json
        $metrics = $results.metrics
        
        if ($metrics) {
            Write-ColorOutput "📊 Métricas principais:" -Color Header
            
            # Taxa de falha
            $failureRate = [math]::Round(($metrics.http_req_failed.values.rate * 100), 2)
            $failureColor = if ($failureRate -lt 1) { 'Success' } elseif ($failureRate -lt 5) { 'Warning' } else { 'Error' }
            Write-ColorOutput "  📉 Taxa de falha: $failureRate%" -Color $failureColor
            
            # Duração das requisições
            if ($metrics.http_req_duration.values) {
                $avgDuration = [math]::Round($metrics.http_req_duration.values.avg, 2)
                $p95Duration = [math]::Round($metrics.http_req_duration.values.'p(95)', 2)
                $p99Duration = [math]::Round($metrics.http_req_duration.values.'p(99)', 2)
                
                Write-ColorOutput "  ⏱️ Duração média: ${avgDuration}ms" -Color Info
                Write-ColorOutput "  📈 P95: ${p95Duration}ms" -Color Info
                Write-ColorOutput "  📈 P99: ${p99Duration}ms" -Color Info
            }
            
            # Total de requisições
            if ($metrics.http_reqs.values) {
                $totalReqs = $metrics.http_reqs.values.count
                $reqRate = [math]::Round($metrics.http_reqs.values.rate, 2)
                Write-ColorOutput "  📊 Total de requisições: $totalReqs" -Color Info
                Write-ColorOutput "  🚀 Taxa de requisições: $reqRate req/s" -Color Info
            }
            
            # Usuários virtuais
            if ($metrics.vus_max.values) {
                $maxVus = $metrics.vus_max.values.max
                Write-ColorOutput "  👥 VUs máximo: $maxVus" -Color Info
            }
            
            # Verificar thresholds
            $thresholds = Get-TestThresholds $TestType
            $passed = Test-Thresholds $failureRate $p95Duration $thresholds
            
            if ($passed) {
                Write-ColorOutput "✅ Todos os thresholds foram atendidos" -Color Success
            } else {
                Write-ColorOutput "❌ Alguns thresholds não foram atendidos" -Color Error
            }
        }
    } catch {
        Write-ColorOutput "❌ Erro ao analisar resultados: $($_.Exception.Message)" -Color Error
    }
}

function Get-TestThresholds {
    param([string]$TestType)
    
    switch ($TestType) {
        'smoke' { return @{ FailureRate = 1; P95Duration = 2000 } }
        'load' { return @{ FailureRate = 5; P95Duration = 3000 } }
        'stress' { return @{ FailureRate = 10; P95Duration = 8000 } }
        'spike' { return @{ FailureRate = 15; P95Duration = 10000 } }
        default { return @{ FailureRate = 5; P95Duration = 3000 } }
    }
}

function Test-Thresholds {
    param(
        [double]$FailureRate,
        [double]$P95Duration,
        [hashtable]$Thresholds
    )
    
    $passed = $true
    
    if ($FailureRate -gt $Thresholds.FailureRate) {
        Write-ColorOutput "  ❌ Taxa de falha muito alta: $FailureRate% > $($Thresholds.FailureRate)%" -Color Error
        $passed = $false
    }
    
    if ($P95Duration -gt $Thresholds.P95Duration) {
        Write-ColorOutput "  ❌ P95 muito alto: ${P95Duration}ms > $($Thresholds.P95Duration)ms" -Color Error
        $passed = $false
    }
    
    return $passed
}

function Generate-HtmlReport {
    param(
        [string]$JsonFile,
        [string]$HtmlFile
    )
    
    Write-ColorOutput "📊 Gerando relatório HTML..." -Color Info
    
    try {
        # Verificar se k6-reporter está disponível
        $reporterPath = Join-Path $PROJECT_ROOT 'node_modules\.bin\k6-reporter.cmd'
        if (-not (Test-Path $reporterPath)) {
            Write-ColorOutput "📦 Instalando k6-reporter..." -Color Info
            Push-Location $PROJECT_ROOT
            & npm install k6-reporter --save-dev
            Pop-Location
        }
        
        if (Test-Path $reporterPath) {
            $title = "Load Test Report - $TestType ($Environment)"
            & $reporterPath $JsonFile --output $HtmlFile --title $title
            
            if (Test-Path $HtmlFile) {
                Write-ColorOutput "✅ Relatório HTML gerado: $HtmlFile" -Color Success
            } else {
                Write-ColorOutput "❌ Falha ao gerar relatório HTML" -Color Error
            }
        } else {
            Write-ColorOutput "⚠️ k6-reporter não disponível - pulando geração de relatório HTML" -Color Warning
        }
    } catch {
        Write-ColorOutput "❌ Erro ao gerar relatório HTML: $($_.Exception.Message)" -Color Error
    }
}

function Show-Summary {
    param([bool]$Success)
    
    Write-ColorOutput "" 
    Write-ColorOutput "📋 RESUMO DA EXECUÇÃO" -Color Header
    Write-ColorOutput "" 
    Write-ColorOutput "Tipo de teste: $TestType" -Color Info
    Write-ColorOutput "Ambiente: $Environment" -Color Info
    
    if ($Duration) {
        Write-ColorOutput "Duração: $Duration" -Color Info
    }
    
    if ($VirtualUsers -gt 0) {
        Write-ColorOutput "Usuários virtuais: $VirtualUsers" -Color Info
    }
    
    Write-ColorOutput "Relatórios: $REPORTS_DIR" -Color Info
    Write-ColorOutput "Logs: $LOGS_DIR" -Color Info
    
    if ($Success) {
        Write-ColorOutput "Status: ✅ SUCESSO" -Color Success
    } else {
        Write-ColorOutput "Status: ❌ FALHA" -Color Error
    }
    
    Write-ColorOutput "" 
}

# MAIN EXECUTION
try {
    # Mostrar ajuda se solicitado
    if ($Help) {
        Show-Help
        exit 0
    }
    
    # Banner
    Write-ColorOutput "🚀 K6 Load Testing Script" -Color Header
    Write-ColorOutput "Tipo: $TestType | Ambiente: $Environment" -Color Info
    Write-ColorOutput ""
    
    # Verificar pré-requisitos
    if (-not (Test-Prerequisites)) {
        exit 1
    }
    
    # Validar configuração
    if (-not (Test-Configuration)) {
        exit 1
    }
    
    # Verificar saúde do sistema
    if (-not (Test-SystemHealth)) {
        exit 1
    }
    
    # Executar teste
    $success = Invoke-LoadTest
    
    # Mostrar resumo
    Show-Summary $success
    
    # Definir código de saída
    if ($success) {
        Write-ColorOutput "🎉 Teste concluído com sucesso!" -Color Success
        exit 0
    } else {
        Write-ColorOutput "💥 Teste falhou!" -Color Error
        exit 1
    }
    
} catch {
    Write-ColorOutput "💥 Erro inesperado: $($_.Exception.Message)" -Color Error
    Write-ColorOutput "Stack trace: $($_.ScriptStackTrace)" -Color Error
    exit 1
}

# Capturar Ctrl+C
trap {
    Write-ColorOutput "" 
    Write-ColorOutput "🛑 Execução interrompida pelo usuário" -Color Warning
    exit 130
}