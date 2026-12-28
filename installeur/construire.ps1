# Construit dist\Azerty-Setup.exe : telecharge le PHP officiel, verifie son empreinte, puis lance Inno Setup 6.
#   powershell -ExecutionPolicy Bypass -File installeur\construire.ps1
$ErrorActionPreference = 'Stop'
$racine = Split-Path $PSScriptRoot; $dist = Join-Path $racine 'dist'; $php = Join-Path $dist 'php'
$branche = '8.4'; $source = 'https://downloads.php.net/~windows/releases'
[Net.ServicePointManager]::SecurityProtocol = 'Tls12'; $ProgressPreference = 'SilentlyContinue'
New-Item -ItemType Directory -Force $dist | Out-Null
$zip = (Invoke-RestMethod "$source/releases.json" -UserAgent 'Mozilla/5.0').$branche.'nts-vs17-x64'.zip
$archive = Join-Path $dist $zip.path
if (-not (Test-Path $archive)) { Invoke-WebRequest "$source/$($zip.path)" -OutFile $archive -UseBasicParsing -UserAgent 'Mozilla/5.0' }
if ((Get-FileHash $archive).Hash -ne $zip.sha256) { throw "Empreinte incorrecte pour $($zip.path)" }
$tout = Join-Path $dist 'php-complet'
if (Test-Path $tout) { Remove-Item -Recurse -Force $tout }
if (Test-Path $php) { Remove-Item -Recurse -Force $php }
Expand-Archive $archive $tout
New-Item -ItemType Directory -Force "$php\ext" | Out-Null
# Seulement ce dont le jeu a besoin
'php.exe', 'php8.dll', 'libsqlite3.dll', 'license.txt' | ForEach-Object { Copy-Item "$tout\$_" $php }
'php_mbstring.dll', 'php_pdo_sqlite.dll' | ForEach-Object { Copy-Item "$tout\ext\$_" "$php\ext" }
'vcruntime140.dll', 'vcruntime140_1.dll' | ForEach-Object { Copy-Item "$env:SystemRoot\System32\$_" $php }
Copy-Item "$PSScriptRoot\php.ini" $php
$iscc = @("$env:LOCALAPPDATA\Programs\Inno Setup 6\ISCC.exe", "${env:ProgramFiles(x86)}\Inno Setup 6\ISCC.exe", "$env:ProgramFiles\Inno Setup 6\ISCC.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $iscc) { throw 'Inno Setup 6 est introuvable : winget install JRSoftware.InnoSetup' }
& $iscc /Qp "$PSScriptRoot\azerty.iss"
if ($LASTEXITCODE) { throw 'Echec de la compilation' }
$setup = Join-Path $dist 'Azerty-Setup.exe'; $h = (Get-FileHash $setup).Hash.ToLower()
[IO.File]::WriteAllText("$setup.sha256", "$h  Azerty-Setup.exe`n")
"$($zip.path) ; $setup ; $([math]::Round((Get-Item $setup).Length / 1MB, 1)) Mo ; $h"
