# Mide en el modelo abierto en Desktop (solo lectura) el tiempo de cada consulta: en frio (cache del motor vacia) y en caliente. Deja datos/rendimiento.json
$ErrorActionPreference = 'Stop'
$d = Join-Path $PSScriptRoot 'datos'
$ms = Get-Process msmdsrv | Select-Object -First 1
$port = (Get-NetTCPConnection -OwningProcess $ms.Id -State Listen | Select-Object -First 1).LocalPort
[void][Reflection.Assembly]::LoadFrom('C:\Program Files\Microsoft Power BI Desktop\bin\Microsoft.PowerBI.AdomdClient.dll')
$c = New-Object Microsoft.AnalysisServices.AdomdClient.AdomdConnection "Data Source=localhost:$port"
$c.Open()
$db = $null; $cmd = $c.CreateCommand(); $cmd.CommandText = 'select [CATALOG_NAME] from $SYSTEM.DBSCHEMA_CATALOGS'; $r = $cmd.ExecuteReader(); if ($r.Read()) { $db = $r.GetValue(0) }; $r.Close()
Add-Type -AssemblyName System.Web.Extensions
$js = New-Object System.Web.Script.Serialization.JavaScriptSerializer; $js.MaxJsonLength = [int]::MaxValue
$qs = $js.DeserializeObject([IO.File]::ReadAllText("$d\consultas_r.json", [Text.Encoding]::UTF8))
function Limpia { $k = $c.CreateCommand(); $k.CommandText = "<ClearCache xmlns=`"http://schemas.microsoft.com/analysisservices/2003/engine`"><Object><DatabaseID>$db</DatabaseID></Object></ClearCache>"; [void]$k.ExecuteNonQuery() }
function Corre($q) { $w = [Diagnostics.Stopwatch]::StartNew(); $k = $c.CreateCommand(); $k.CommandText = $q; $r = $k.ExecuteReader(); $n = 0; $b = 0; while ($r.Read()) { $n++; for ($i = 0; $i -lt $r.FieldCount; $i++) { $v = $r.GetValue($i); if ($v -is [string]) { $b += $v.Length } else { $b += 8 } } }; $r.Close(); $w.Stop(); return @($w.Elapsed.TotalMilliseconds, $n, $b) }
[void](Corre 'EVALUATE ROW("a",1)')
$out = New-Object Collections.ArrayList
foreach ($q in $qs) {
  try { $f = @(); foreach ($i in 1..3) { Limpia; $x = Corre $q['q']; $f += $x[0] }; $h = @(); foreach ($i in 1..3) { $y = Corre $q['q']; $h += $y[0] }
    $f = $f | Sort-Object; $h = $h | Sort-Object
    [void]$out.Add("{`"k`":$($q['k']),`"frio`":$([Math]::Round($f[1]).ToString()),`"caliente`":$([Math]::Round($h[1]).ToString()),`"filas`":$($x[1]),`"car`":$($x[2])}") }
  catch { [void]$out.Add("{`"k`":$($q['k']),`"error`":1}"); $_.Exception.Message.Substring(0, [Math]::Min(250, $_.Exception.Message.Length)) }
}
[IO.File]::WriteAllText("$d\rendimiento.json", '[' + ($out -join ',') + ']')
# tamaño del modelo en memoria
$k = $c.CreateCommand(); $k.CommandText = 'select DIMENSION_NAME, COLUMN_ID, DICTIONARY_SIZE from $SYSTEM.DISCOVER_STORAGE_TABLE_COLUMNS'; $r = $k.ExecuteReader(); $t = @{}; $col = @{}; while ($r.Read()) { $s = [double]$r.GetValue(2); $t[$r.GetValue(0)] += $s; $col["$($r.GetValue(0)).$($r.GetValue(1))"] += $s }; $r.Close()
$k.CommandText = 'select DIMENSION_NAME, USED_SIZE from $SYSTEM.DISCOVER_STORAGE_TABLE_COLUMN_SEGMENTS'; $r = $k.ExecuteReader(); while ($r.Read()) { $t[$r.GetValue(0)] += [double]$r.GetValue(1) }; $r.Close()
'modelo en memoria KB: ' + [Math]::Round((($t.Values | Measure-Object -Sum).Sum) / 1KB)
$t.GetEnumerator() | Sort-Object Value -Descending | Select-Object -First 6 | ForEach-Object { "  $($_.Key): $([Math]::Round($_.Value/1KB)) KB" }
$col.GetEnumerator() | Sort-Object Value -Descending | Select-Object -First 5 | ForEach-Object { "  columna $($_.Key): $([Math]::Round($_.Value/1KB)) KB" }
$p = Get-Process msmdsrv, PBIDesktop, msedgewebview2 -ErrorAction SilentlyContinue | Group-Object ProcessName | ForEach-Object { "$($_.Name) x$($_.Count): $([Math]::Round(($_.Group | Measure-Object WorkingSet64 -Sum).Sum/1MB)) MB" }; $p
$c.Close()
