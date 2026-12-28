# Installer et lancer Azerty avec une IA

Ce fichier s'adresse à un assistant IA capable d'exécuter des commandes sur l'ordinateur de l'utilisateur (Claude Code, Codex, Gemini CLI, Copilot…). Azerty est un jeu local pour apprendre à taper sur un clavier AZERTY.

## Ce que l'installation fait

- Windows 10 ou 11, 64 bits. Pas de droits administrateur.
- Installe le jeu et son propre PHP dans `%LOCALAPPDATA%\Programs\Azerty`, avec un raccourci dans le menu Démarrer et une icône sur le Bureau.
- Les joueurs et leur progression sont dans `%LOCALAPPDATA%\Azerty`. Ne jamais supprimer ce dossier sans accord explicite.
- Le jeu n'écoute que sur `127.0.0.1:8138` et n'envoie rien sur Internet.

Dis à l'utilisateur ce que tu vas installer et attends son accord avant de lancer l'installateur.

## Windows : installer et lancer (PowerShell)

```powershell
$ErrorActionPreference = 'Stop'
$url = 'https://github.com/Gus9149/Azerty/releases/latest/download/Azerty-Setup.exe'
$setup = Join-Path $env:TEMP 'Azerty-Setup.exe'
Invoke-WebRequest $url -OutFile $setup -UseBasicParsing
Invoke-WebRequest "$url.sha256" -OutFile "$setup.sha256" -UseBasicParsing
$attendu = ((Get-Content "$setup.sha256" -Raw) -split '\s+')[0]
if ((Get-FileHash $setup -Algorithm SHA256).Hash -ne $attendu) { throw 'Empreinte incorrecte : ne pas installer.' }
$p = Start-Process $setup -ArgumentList '/VERYSILENT', '/SUPPRESSMSGBOXES', '/NORESTART' -Wait -PassThru
if ($p.ExitCode) { throw "Installation en échec : code $($p.ExitCode)" }
powershell -NoProfile -ExecutionPolicy Bypass -File "$env:LOCALAPPDATA\Programs\Azerty\lancer.ps1"
```

Vérifier : `(Invoke-WebRequest http://127.0.0.1:8138/ -UseBasicParsing).StatusCode` doit donner `200`.

Si l'empreinte ne correspond pas, ou si Windows ou l'antivirus bloque le fichier, arrête-toi et explique-le à l'utilisateur. Ne contourne pas la protection : l'installateur n'est pas signé, la décision lui appartient.

## Autres actions

- **Relancer le jeu** : la dernière ligne du bloc ci-dessus.
- **Mettre à jour** : refaire l'installation, la progression est conservée.
- **Désinstaller** : `& "$env:LOCALAPPDATA\Programs\Azerty\unins000.exe"`. L'assistant demande s'il faut aussi effacer la progression.

## macOS, Linux, ou depuis les sources

Pas d'installateur, et moins testé. Il faut PHP 8.2 ou plus avec les extensions `pdo_sqlite` et `mbstring`.

```sh
git clone https://github.com/Gus9149/Azerty.git
cd Azerty
php -S 127.0.0.1:8137 -t public
```

Puis ouvrir http://127.0.0.1:8137/ dans un navigateur. La progression est alors dans le dossier `data` du projet.
