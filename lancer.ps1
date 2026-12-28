# Demarre le serveur local (PHP de XAMPP, invisible) puis ouvre le jeu dans sa propre fenetre.
param([switch]$SansFenetre)
$port = 8137
$adresse = "http://127.0.0.1:$port/"
function Test-Jeu { try { (Invoke-WebRequest $adresse -UseBasicParsing -TimeoutSec 2).Content -match '<title>Azerty</title>' } catch { $false } }
function Show-Erreur($texte) { Add-Type -AssemblyName System.Windows.Forms; [void][System.Windows.Forms.MessageBox]::Show($texte, 'Azerty') }

if (-not (Test-Jeu)) {
    $php = @('C:\xampp\php\php.exe', (Get-Command php -ErrorAction SilentlyContinue).Source) | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
    if (-not $php) { Show-Erreur 'PHP est introuvable (attendu : C:\xampp\php\php.exe).'; exit 1 }
    Start-Process $php -ArgumentList '-S', "127.0.0.1:$port", '-t', 'public' -WorkingDirectory $PSScriptRoot -WindowStyle Hidden
    for ($i = 0; $i -lt 20 -and -not (Test-Jeu); $i++) { Start-Sleep -Milliseconds 250 }
    if (-not (Test-Jeu)) { Show-Erreur "Le jeu n'a pas pu demarrer (port $port)."; exit 1 }
}
if ($SansFenetre) { exit 0 }
$nav = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if ($nav) { Start-Process $nav -ArgumentList "--app=$adresse", '--start-maximized' } else { Start-Process $adresse }
