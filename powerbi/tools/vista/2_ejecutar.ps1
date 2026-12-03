# Vista previa, paso 2: ejecuta las consultas en el modelo abierto en Power BI Desktop (solo lectura) y guarda datos/resultados.json
$ErrorActionPreference = 'Stop'
$d = Join-Path $PSScriptRoot 'datos'
$ms = Get-Process msmdsrv | Select-Object -First 1
$port = (Get-NetTCPConnection -OwningProcess $ms.Id -State Listen | Select-Object -First 1).LocalPort
[void][Reflection.Assembly]::LoadFrom('C:\Program Files\Microsoft Power BI Desktop\bin\Microsoft.PowerBI.AdomdClient.dll')
$c = New-Object Microsoft.AnalysisServices.AdomdClient.AdomdConnection "Data Source=localhost:$port"
$c.Open()
Add-Type -AssemblyName System.Web.Extensions
$js = New-Object System.Web.Script.Serialization.JavaScriptSerializer; $js.MaxJsonLength = [int]::MaxValue
$qs = $js.DeserializeObject([IO.File]::ReadAllText("$d\consultas.json", [Text.Encoding]::UTF8))
$res = New-Object "Collections.Generic.Dictionary[string,object]"; $bad = 0
foreach ($q in $qs) {
  try {
    $cmd = $c.CreateCommand(); $cmd.CommandText = $q['q']; $r = $cmd.ExecuteReader(); $rows = New-Object Collections.ArrayList
    while ($r.Read()) { $a = New-Object object[] $r.FieldCount; for ($i = 0; $i -lt $r.FieldCount; $i++) { $v = $r.GetValue($i); if ($v -is [DateTime]) { $v = $v.ToString('yyyy-MM-ddTHH:mm:ss') } elseif ($v -is [DBNull]) { $v = $null }; if ($null -ne $v) { $v = $v.psobject.BaseObject }; $a[$i] = $v }; [void]$rows.Add($a) }
    $r.Close(); $res["$($q['k'])"] = $rows.psobject.BaseObject
  } catch { $bad++; $m = $_.Exception.Message; "consulta $($q['k']): " + $m.Substring(0, [Math]::Min(300, $m.Length)); try { $r.Close() } catch {}; $res["$($q['k'])"] = [object[]]@() }
}
$c.Close()
[IO.File]::WriteAllText("$d\resultados.json", $js.Serialize($res), (New-Object Text.UTF8Encoding $false))
"ok $($qs.Count) consultas, $bad con error"
