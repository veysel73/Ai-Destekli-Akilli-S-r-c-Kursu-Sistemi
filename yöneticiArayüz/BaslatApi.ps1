$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$apiProject = Join-Path $projectRoot 'Api.csproj'
$apiUrl = 'http://127.0.0.1:5082'
$expectedDatabase = [string]::Concat('S', [char]0x00FC, 'r', [char]0x00FC, 'c', [char]0x00FC, 'DB2')

$listener = Get-NetTCPConnection -LocalPort 5082 -State Listen -ErrorAction SilentlyContinue
if ($listener) {
    try {
        $health = Invoke-RestMethod -Uri "$apiUrl/api/health" -TimeoutSec 3
    }
    catch {
        $ownerIds = @($listener | Select-Object -ExpandProperty OwningProcess -Unique)
        foreach ($ownerId in $ownerIds) {
            $owner = Get-CimInstance Win32_Process -Filter "ProcessId = $ownerId" -ErrorAction SilentlyContinue
            $isThisProjectApi = $owner -and $owner.CommandLine -and ($owner.CommandLine -like "*$projectRoot*")
            if (-not $isThisProjectApi) {
                $ownerName = if ($owner) { $owner.Name } else { 'bilinmeyen işlem' }
                throw "5082 portu yanıt vermiyor ve $ownerName (PID $ownerId) tarafından kullanılıyor. Başka bir uygulama olabileceği için otomatik olarak durdurulmadı."
            }
            Stop-Process -Id $ownerId -Force -ErrorAction Stop
        }
        Start-Sleep -Milliseconds 500
    }
    if ($health -and $health.status -eq 'ok' -and [string]::Equals([string]$health.database, $expectedDatabase, [StringComparison]::OrdinalIgnoreCase)) {
        Write-Host "API zaten çalışıyor. Veritabanı: $($health.database)"
        exit 0
    }
    if ($health) {
        throw "API yanıt verdi ancak beklenen veritabanı SürücüDB2 değil. Yanıt: $($health.database)"
    }
}

$dotnet = Get-Command dotnet -ErrorAction SilentlyContinue
if (-not $dotnet) {
    throw '.NET SDK bulunamadı. .NET 9 SDK kurulumunu kontrol edin.'
}

$runtimes = & dotnet --list-runtimes
if ($LASTEXITCODE -ne 0 -or -not ($runtimes | Select-String '^Microsoft\.AspNetCore\.App 9\.')) {
    throw '.NET 9 ASP.NET Core runtime bulunamadı. API net9.0 üzerinde çalışır.'
}

Write-Host 'SürücüDB2 API arka planda başlatılıyor.'
Write-Host "API adresi: $apiUrl"
$stdoutLog = Join-Path $projectRoot '.api-background-out.log'
$stderrLog = Join-Path $projectRoot '.api-background-error.log'
$projectArgument = '"' + $apiProject + '"'
$arguments = @('run', '--project', $projectArgument, '--no-launch-profile', '--urls', $apiUrl)
$apiProcess = Start-Process -FilePath $dotnet.Source `
    -ArgumentList $arguments `
    -WorkingDirectory $projectRoot `
    -WindowStyle Hidden `
    -RedirectStandardOutput $stdoutLog `
    -RedirectStandardError $stderrLog `
    -PassThru

$listenerReady = $false
for ($attempt = 0; $attempt -lt 60; $attempt++) {
    if ($apiProcess.HasExited) { break }
    $client = $null
    try {
        $client = [System.Net.Sockets.TcpClient]::new()
        $connect = $client.BeginConnect('127.0.0.1', 5082, $null, $null)
        if ($connect.AsyncWaitHandle.WaitOne(500)) {
            $client.EndConnect($connect)
            $listenerReady = $true
            break
        }
    }
    catch { }
    finally { if ($client) { $client.Dispose() } }
}

if ($listenerReady) {
    try {
        # The API health route also opens SQL Server. Allow longer than the
        # connection string's five-second SQL timeout, especially on startup.
        $health = Invoke-RestMethod -Uri "$apiUrl/api/health" -TimeoutSec 10
        if ($health.status -eq 'ok' -and [string]::Equals([string]$health.database, $expectedDatabase, [StringComparison]::OrdinalIgnoreCase)) {
            Write-Host "API çalışıyor. Veritabanı: $($health.database)"
            Write-Host "API işlemi: $($apiProcess.Id)"
            exit 0
        }
        $healthError = "Beklenen veritabanı SürücüDB2 değildi. Yanıt: $($health.database)"
    }
    catch {
        $healthError = $_.ErrorDetails.Message
        if ([string]::IsNullOrWhiteSpace($healthError)) { $healthError = $_.Exception.Message }
    }
}
else {
    $healthError = 'API işlemi başlatıldı ancak 30 saniye içinde 5082 portunda dinlemeye başlamadı.'
}

$details = if (Test-Path $stderrLog) { (Get-Content $stderrLog -Tail 20 -ErrorAction SilentlyContinue) -join [Environment]::NewLine } else { '' }
if ([string]::IsNullOrWhiteSpace($details) -and (Test-Path $stdoutLog)) {
    $details = (Get-Content $stdoutLog -Tail 20 -ErrorAction SilentlyContinue) -join [Environment]::NewLine
}
if ($apiProcess.HasExited) {
    throw "API başlatılamadı. $healthError`nGünlük: $stderrLog`n$details"
}
throw "API dinliyor ancak SürücüDB2 sağlık kontrolü başarısız. $healthError`nGünlük: $stderrLog`n$details"
