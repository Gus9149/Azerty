; Assistant d'installation d'Azerty (Inno Setup 6). Construire avec construire.ps1.
#define Version "1.0.0"
#define PS "{sys}\WindowsPowerShell\v1.0\powershell.exe"
#define Args "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File """"{app}\lancer.ps1"""""
[Setup]
AppId={{6B0E3C52-8B1B-4E0B-9C55-A2E27A8137AF}
AppName=Azerty
AppVersion={#Version}
AppVerName=Azerty {#Version}
AppPublisher=Gus9149
AppPublisherURL=https://github.com/Gus9149/Azerty
DefaultDirName={localappdata}\Programs\Azerty
DisableProgramGroupPage=yes
DisableDirPage=auto
DisableWelcomePage=no
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
; 64 bits : sinon le PowerShell appele ne voit pas le PHP a arreter
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0
OutputDir=..\dist
OutputBaseFilename=Azerty-Setup
SetupIconFile=..\azerty.ico
UninstallDisplayIcon={app}\azerty.ico
WizardStyle=modern
Compression=lzma2/max
SolidCompression=yes

[Languages]
Name: "fr"; MessagesFile: "compiler:Languages\French.isl"

[Messages]
WelcomeLabel2=Azerty apprend à taper au clavier à toute la famille, de 6 ans à l'âge adulte.%n%nTout est inclus : rien d'autre à installer, pas de compte à créer. Les données des joueurs restent sur cet ordinateur.

[Tasks]
Name: "bureau"; Description: "Mettre une icône sur le Bureau"

[Files]
Source: "..\public\*"; DestDir: "{app}\public"; Flags: recursesubdirs ignoreversion
Source: "..\lancer.ps1"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\azerty.ico"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\LICENSE"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\dist\php\*"; DestDir: "{app}\php"; Flags: recursesubdirs ignoreversion

[Icons]
Name: "{autoprograms}\Azerty"; Filename: "{#PS}"; Parameters: "{#Args}"; WorkingDir: "{app}"; IconFilename: "{app}\azerty.ico"; Flags: runminimized
Name: "{autodesktop}\Azerty"; Filename: "{#PS}"; Parameters: "{#Args}"; WorkingDir: "{app}"; IconFilename: "{app}\azerty.ico"; Flags: runminimized; Tasks: bureau

[Run]
Filename: "{#PS}"; Parameters: "{#Args}"; Description: "Jouer maintenant"; Flags: postinstall nowait skipifsilent runhidden

[Code]
procedure ArreterJeu;
var Code: Integer;
begin
  if FileExists(ExpandConstant('{app}\lancer.ps1')) then
    Exec(ExpandConstant('{sys}\WindowsPowerShell\v1.0\powershell.exe'),
      '-NoProfile -ExecutionPolicy Bypass -File "' + ExpandConstant('{app}\lancer.ps1') + '" -Arreter',
      ExpandConstant('{sys}'), SW_HIDE, ewWaitUntilTerminated, Code);
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
begin
  ArreterJeu;
  Result := '';
end;

procedure CurUninstallStepChanged(Etape: TUninstallStep);
begin
  if Etape = usUninstall then ArreterJeu;
  { La progression est gardée, sauf demande explicite. En mode silencieux, elle est toujours gardée. }
  if (Etape = usPostUninstall) and DirExists(ExpandConstant('{localappdata}\Azerty')) and not UninstallSilent then
    if MsgBox('Effacer aussi les joueurs et leur progression ?' + #13#10 + 'Répondez Non pour les retrouver en cas de réinstallation.', mbConfirmation, MB_YESNO or MB_DEFBUTTON2) = IDYES then
      DelTree(ExpandConstant('{localappdata}\Azerty'), True, True, True);
end;
