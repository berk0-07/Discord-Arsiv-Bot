$ErrorActionPreference = "Stop"

$projectRoot = $PSScriptRoot
$pidFile = Join-Path $projectRoot ".bot.pid"

if (Test-Path -LiteralPath $pidFile) {
    $savedPid = 0
    $isValidPid = [int]::TryParse((Get-Content -LiteralPath $pidFile -Raw).Trim(), [ref]$savedPid)
    if ($isValidPid) {
        $existingProcess = Get-CimInstance Win32_Process -Filter "ProcessId = $savedPid" -ErrorAction SilentlyContinue
        if ($existingProcess -and $existingProcess.CommandLine -match 'run-bot-console\.bat') {
            Write-Output "Bot zaten çalışıyor (PID $savedPid)."
            exit 0
        }
    }

    Remove-Item -LiteralPath $pidFile -Force
}

$null = Get-Command npm.cmd -ErrorAction Stop
$consoleScript = Join-Path $projectRoot "run-bot-console.bat"
$botProcess = Start-Process `
    -FilePath $env:ComSpec `
    -ArgumentList @("/k", "`"$consoleScript`"") `
    -WorkingDirectory $projectRoot `
    -PassThru

Set-Content -LiteralPath $pidFile -Value $botProcess.Id -Encoding ascii
Write-Output "Bot başlatıldı (PID $($botProcess.Id)). Kalradia Arsiv konsolu açık kalacak."
