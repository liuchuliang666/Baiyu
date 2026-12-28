#define Title "十五班元旦联欢"
[Setup]
AppId=Class15.WGSZ.NewYearParty
AppName={#Title}
AppVersion={#AppVersion}
DefaultDirName={localappdata}\Programs\Class15
PrivilegesRequired=lowest
ArchitecturesAllowed=x64
ArchitecturesInstallIn64BitMode=x64
DisableProgramGroupPage=yes
DisableDirPage=no
OutputBaseFilename=Class15-Setup-{#AppVersion}-x64
Compression=lzma2/fast
SolidCompression=yes
WizardStyle=modern
UninstallDisplayIcon={app}\{#Title}.exe

[Files]
Source: "{#SourceRoot}\*"; DestDir: "{app}"; Excludes: "party-save.json*"; Flags: ignoreversion recursesubdirs

[Icons]
Name: "{userprograms}\{#Title}"; Filename: "{app}\{#Title}.exe"
Name: "{userdesktop}\{#Title}"; Filename: "{app}\{#Title}.exe"
