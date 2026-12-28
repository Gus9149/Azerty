# Demarre le serveur local (PHP, invisible) puis ouvre le jeu dans sa propre fenetre.
#   -SansFenetre : demarre seulement le serveur     -Arreter : arrete le serveur de la version installee
param([switch]$SansFenetre, [switch]$Arreter)
$phpFourni = Join-Path $PSScriptRoot 'php\php.exe'
$installe = Test-Path $phpFourni            # version installee : PHP fourni, donnees dans le profil Windows
$port = if ($installe) { 8138 } else { 8137 }
$adresse = "http://127.0.0.1:$port/"
function Test-Jeu { try { (Invoke-WebRequest $adresse -UseBasicParsing -TimeoutSec 2).Content -match '<title>Azerty</title>' } catch { $false } }
function Show-Erreur($texte) {
    if ($SansFenetre) { Write-Error $texte; return }
    Add-Type -AssemblyName System.Windows.Forms; [void][System.Windows.Forms.MessageBox]::Show($texte, 'Azerty')
}

if ($Arreter) {
    # Attendre la vraie fin du programme : sinon Windows garde ses fichiers et ils ne peuvent pas etre effaces.
    if ($installe) { Get-Process php -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq $phpFourni } | ForEach-Object { $_.Kill(); [void]$_.WaitForExit(5000) } }
    exit 0
}
if (-not (Test-Jeu)) {
    if ($installe) { $php = $phpFourni; $env:AZERTY_DATA = Join-Path $env:LOCALAPPDATA 'Azerty' }
    else { $php = @('C:\xampp\php\php.exe', (Get-Command php -ErrorAction SilentlyContinue).Source) | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1 }
    if (-not $php) { Show-Erreur 'PHP est introuvable (C:\xampp\php\php.exe ou commande php).'; exit 1 }
    Start-Process $php -ArgumentList '-S', "127.0.0.1:$port", '-t', 'public' -WorkingDirectory $PSScriptRoot -WindowStyle Hidden
    for ($i = 0; $i -lt 40 -and -not (Test-Jeu); $i++) { Start-Sleep -Milliseconds 250 }
    if (-not (Test-Jeu)) { Show-Erreur "Le jeu n'a pas pu demarrer (port $port)."; exit 1 }
}
if ($SansFenetre) { exit 0 }
$nav = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if ($nav) { Start-Process $nav -ArgumentList "--app=$adresse", '--start-maximized' } else { Start-Process $adresse }
