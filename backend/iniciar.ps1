$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot

# Impede duas inicializacoes simultaneas pelo iniciador.
$startupLock = [System.Threading.Mutex]::new($false, 'Local\NexoraBackendStartup8080')
$hasLock = $false
try {
    $hasLock = $startupLock.WaitOne(0)
    if (-not $hasLock) {
        Write-Host 'O Nexora ja esta sendo iniciado em outra janela.'
        exit 0
    }

    $listeners = @(Get-NetTCPConnection -State Listen -LocalPort 8080 -ErrorAction SilentlyContinue)
    if ($listeners.Count -gt 0) {
        $owners = @($listeners.OwningProcess | Sort-Object -Unique)
        $isNexora = $true
        foreach ($ownerId in $owners) {
            $processInfo = Get-CimInstance Win32_Process -Filter "ProcessId = $ownerId"
            if (-not $processInfo -or $processInfo.Name -ne 'java.exe' -or
                $processInfo.CommandLine -notmatch '(?:\scom\.nexora\.backend\.BackendApplication(?:\s|$)|[\\/]nexora-backend\.jar(?:"|\s|$))') {
                $isNexora = $false
            }
        }
        if ($isNexora) {
            Write-Host 'O Nexora ja esta rodando em http://localhost:8080. Nenhuma nova instancia foi iniciada.'
            exit 0
        }
        Write-Host ('A porta 8080 esta ocupada por outro processo (PID: ' + ($owners -join ', ') + '). Libere a porta antes de iniciar o Nexora.')
        exit 1
    }

    # Nomes efetivamente utilizados pelo application.properties atual.
    if ($env:NEXORA_JWT_SECRET) { $env:JWT_SECRET = $env:NEXORA_JWT_SECRET }
    if ($env:NEXORA_BREVO_API_KEY) { $env:BREVO_API_KEY = $env:NEXORA_BREVO_API_KEY }
    $required = @('NEXORA_DB_PASSWORD', 'JWT_SECRET', 'BREVO_API_KEY')
    $missing = @($required | Where-Object { [string]::IsNullOrWhiteSpace([Environment]::GetEnvironmentVariable($_)) })
    if ($missing.Count -gt 0) { throw ('Configure as variaveis: ' + ($missing -join ', ')) }
    if ([Text.Encoding]::UTF8.GetByteCount($env:JWT_SECRET) -lt 32) { throw 'JWT_SECRET precisa ter pelo menos 32 bytes.' }
    $javaExecutable = if ($env:JAVA_HOME) { Join-Path $env:JAVA_HOME 'bin\java.exe' } else { 'java' }
    if (Test-Path -LiteralPath 'bin\nexora-backend.jar') {
        & $javaExecutable -jar 'bin\nexora-backend.jar'
    } else {
        & '.\mvnw.cmd' spring-boot:run
    }
    $backendExitCode = $LASTEXITCODE
    exit $backendExitCode
} finally {
    if ($hasLock) { $startupLock.ReleaseMutex() }
    $startupLock.Dispose()
}

