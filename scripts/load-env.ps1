# Load .env variables into current PowerShell session
# Usage: . .\scripts\load-env.ps1

$envFile = Join-Path $PSScriptRoot "..\\.env"

if (-not (Test-Path $envFile)) {
    Write-Host "Error: .env file not found at $envFile" -ForegroundColor Red
    exit 1
}

Get-Content $envFile | ForEach-Object {
    if ($_ -match '^\s*([^#]\S+)\s*=\s*(.*)') {
        $envVar = $matches[1]
        $envValue = $matches[2]
        [Environment]::SetEnvironmentVariable($envVar, $envValue)
        Write-Host "Set: $envVar" -ForegroundColor Green
    }
}

Write-Host "`nEnvironment variables loaded successfully!" -ForegroundColor Cyan
