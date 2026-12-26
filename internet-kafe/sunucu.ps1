# Oyunu ek program kurmadan acan kucuk dosya sunucusu (Windows PowerShell). Yalniz bu bilgisayardan erisilir.
param([switch]$Acma)
$ErrorActionPreference = 'Stop'
$kok = [IO.Path]::GetFullPath($PSScriptRoot)
$adres = 'http://localhost:8123/'
$tur = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript'; '.css'='text/css'; '.json'='application/json'; '.webp'='image/webp'; '.png'='image/png'; '.glb'='model/gltf-binary' }
function Start-NeonOyun { if ($Acma) { return }; try { Start-Process msedge "--app=$adres --start-maximized" } catch { Start-Process $adres } }
$s = New-Object System.Net.HttpListener
$s.Prefixes.Add($adres)
try { $s.Start() } catch { Write-Host 'Oyun zaten acik olabilir, pencere aciliyor.'; Start-NeonOyun; Start-Sleep 3; exit }
Write-Host 'NEON VARDIYA calisiyor. Oynarken bu pencereyi kapatma.'
Start-NeonOyun
while ($s.IsListening) {
  $c = $s.GetContext(); $r = $c.Response
  try {
    $yol = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/')
    if ($yol -eq '') { $yol = 'index.html' }
    $f = [IO.Path]::GetFullPath([IO.Path]::Combine($kok, $yol))
    if ($f.StartsWith($kok + [IO.Path]::DirectorySeparatorChar) -and [IO.File]::Exists($f)) {
      $b = [IO.File]::ReadAllBytes($f); $t = $tur[[IO.Path]::GetExtension($f).ToLower()]
      if (-not $t) { $t = 'application/octet-stream' }
      $r.ContentType = $t; $r.ContentLength64 = $b.Length; $r.OutputStream.Write($b, 0, $b.Length)
    } else { $r.StatusCode = 404 }
  } catch { } finally { try { $r.Close() } catch { } }
}
