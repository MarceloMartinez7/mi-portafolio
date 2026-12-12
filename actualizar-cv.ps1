param(
    [string]$Archivo,
    [ValidateSet('es', 'en')]
    [string]$Idioma = 'es'
)

$ErrorActionPreference = 'Stop'
try {
    $projectPython = Join-Path $PSScriptRoot '.venv\Scripts\python.exe'
    $cvScript = Join-Path $PSScriptRoot 'scripts\update_cv.py'
    if (-not (Test-Path -LiteralPath $projectPython -PathType Leaf)) {
        throw 'Primero prepara el entorno con .\iniciar.ps1 -Preparar.'
    }

    if ([string]::IsNullOrWhiteSpace($Archivo)) {
        Add-Type -AssemblyName System.Windows.Forms
        $cvDialog = New-Object System.Windows.Forms.OpenFileDialog
        try {
            $cvLanguage = if ($Idioma -eq 'en') { 'ingles' } else { 'espanol' }
            $cvDialog.Title = "Selecciona tu curriculum en $cvLanguage (PDF)"
            $cvDialog.Filter = 'Archivos PDF (*.pdf)|*.pdf'
            $cvDialog.Multiselect = $false
            $cvDialog.CheckFileExists = $true
            if ($cvDialog.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) {
                Write-Host 'Seleccion cancelada. El CV no se modifico.'
                return
            }
            $Archivo = $cvDialog.FileName
        } finally {
            $cvDialog.Dispose()
        }
    }

    & $projectPython $cvScript --language $Idioma -- $Archivo
    if ($LASTEXITCODE -ne 0) {
        throw 'Revisa el archivo PDF indicado y vuelve a intentarlo.'
    }
} catch {
    Write-Host "No se pudo preparar el CV: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
