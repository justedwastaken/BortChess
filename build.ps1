# Rebuilds the icon, the shell exe, and then the installer (order matters:
# the installer embeds dist\ChessComWeb.exe, so it must always be rebuilt last).
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot

python make_icon.py
if ($LASTEXITCODE -ne 0) { throw "make_icon.py failed" }

python -m PyInstaller ChessComWeb.spec --noconfirm
if ($LASTEXITCODE -ne 0) { throw "ChessComWeb.spec build failed" }

python -m PyInstaller ChessComSetup.spec --noconfirm
if ($LASTEXITCODE -ne 0) { throw "ChessComSetup.spec build failed" }

Get-Item dist\ChessComWeb.exe, dist\ChessComSetup.exe |
    ForEach-Object { '{0}  ({1:N1} MB)' -f $_.FullName, ($_.Length / 1MB) }
