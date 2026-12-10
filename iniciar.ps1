param(
    [switch]$Preparar
)

$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    $projectPython = Join-Path $PSScriptRoot '.venv\Scripts\python.exe'
    $projectReflex = Join-Path $PSScriptRoot '.venv\Scripts\reflex.exe'
    if (-not (Test-Path -LiteralPath $projectPython)) {
        Write-Host 'Creando el entorno virtual del portafolio...'
        & python -m venv .venv
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo crear el entorno. Comprueba que Python 3.11 o superior este instalado.' }
    }

    $dependencyFile = if (Test-Path -LiteralPath 'requirements-lock.txt') { 'requirements-lock.txt' } else { 'requirements.txt' }
    $requirementsHash = (Get-FileHash -LiteralPath 'requirements.txt' -Algorithm SHA256).Hash + (Get-FileHash -LiteralPath $dependencyFile -Algorithm SHA256).Hash
    $installStamp = Join-Path $PSScriptRoot '.venv\portfolio-requirements.sha256'
    $installedHash = if (Test-Path -LiteralPath $installStamp) { (Get-Content -LiteralPath $installStamp -Raw).Trim() } else { '' }
    if ($installedHash -ne $requirementsHash -or -not (Test-Path -LiteralPath $projectReflex)) {
        Write-Host 'Instalando las dependencias del proyecto...'
        & $projectPython -m pip install -r requirements.txt -r $dependencyFile
        if ($LASTEXITCODE -ne 0) { throw 'No se pudieron instalar las dependencias.' }
        Set-Content -LiteralPath $installStamp -Value $requirementsHash -Encoding ascii
    }

    if (-not (Test-Path -LiteralPath '.web\reflex.json')) {
        & $projectReflex init --no-agents
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo inicializar Reflex.' }
    }

    if ($Preparar) {
        & $projectReflex compile --dry
        if ($LASTEXITCODE -ne 0) { throw 'La comprobacion del portafolio fallo.' }
    } else {
        Write-Host 'Portafolio de Marcelo: http://localhost:3000'
        Write-Host 'Pulsa Ctrl+C para detener el servidor.'
        & $projectReflex run --frontend-only
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo iniciar el portafolio.' }
    }
} finally {
    Pop-Location
}
