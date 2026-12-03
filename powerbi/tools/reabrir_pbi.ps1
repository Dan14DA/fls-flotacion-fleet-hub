# Cierra Power BI Desktop SIN GUARDAR (como elegir "No guardar") y vuelve a abrir el informe. Espera a que cargue.
# Uso: powershell -ExecutionPolicy Bypass -File tools\reabrir_pbi.ps1
$f = Join-Path $PSScriptRoot '..\FLS-Flotacion.pbip'
$p = Get-Process PBIDesktop -ErrorAction SilentlyContinue
if ($p) { $p | Stop-Process -Force; $w = [Diagnostics.Stopwatch]::StartNew(); while ((Get-Process PBIDesktop, msmdsrv -ErrorAction SilentlyContinue) -and $w.Elapsed.TotalSeconds -lt 30) { Start-Sleep -Milliseconds 500 } }
Start-Process (Resolve-Path $f)
$w = [Diagnostics.Stopwatch]::StartNew()
do { Start-Sleep -Seconds 2; $x = Get-Process PBIDesktop -ErrorAction SilentlyContinue | Select-Object -First 1 } while ($w.Elapsed.TotalSeconds -lt 150 -and -not ($x -and $x.MainWindowTitle -match 'FLS' -and (Get-Process msmdsrv -ErrorAction SilentlyContinue)))
if ($x -and $x.MainWindowTitle -match 'FLS') { "Power BI abierto en $([math]::Round($w.Elapsed.TotalSeconds)) s" } else { 'Power BI no termino de abrir en 150 s' }
