$ErrorActionPreference = "Stop"

$projectRoot = $PSScriptRoot
$pidFile = Join-Path $projectRoot ".bot.pid"

if (-not (Test-Path -LiteralPath $pidFile)) {
    Write-Output "Bu klasörden start.bat ile başlatılmış bir bot bulunamadı."
    exit 0
}

$savedPid = 0
if (-not [int]::TryParse((Get-Content -LiteralPath $pidFile -Raw).Trim(), [ref]$savedPid)) {
    throw "Bot PID dosyası geçersiz. Dosyayı kontrol edin: $pidFile"
}

$processes = @(Get-CimInstance Win32_Process)
$rootProcess = $processes | Where-Object { $_.ProcessId -eq $savedPid } | Select-Object -First 1
if (-not $rootProcess) {
    Remove-Item -LiteralPath $pidFile -Force
    Write-Output "Bot zaten kapalıydı; eski PID kaydı temizlendi."
    exit 0
}

if ($rootProcess.CommandLine -notmatch 'run-bot-console\.bat') {
    throw "PID $savedPid artık bot işlemi değil. Güvenlik için işlem durdurulmadı; eski PID kaydını kontrol edin."
}

$processIds = [System.Collections.Generic.List[int]]::new()
$processIds.Add($savedPid)
$foundNewProcess = $true
while ($foundNewProcess) {
    $foundNewProcess = $false
    foreach ($process in $processes) {
        if ($processIds.Contains([int]$process.ParentProcessId) -and -not $processIds.Contains([int]$process.ProcessId)) {
            $processIds.Add([int]$process.ProcessId)
            $foundNewProcess = $true
        }
    }
}

foreach ($processId in @($processIds | Select-Object -Skip 1 | Sort-Object -Descending)) {
    Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
}
Stop-Process -Id $savedPid -Force
Remove-Item -LiteralPath $pidFile -Force

Write-Output "Bot ve yalnızca ona bağlı işlemler durduruldu."
