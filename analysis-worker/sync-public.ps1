# Copies the desktop/web assets required by the Bort Analysis Worker into ./public.
# Run this before `npx wrangler deploy` after changing wintr/, boards/, pieces/, or sounds/.
$ErrorActionPreference = "Stop"

$workerDir = $PSScriptRoot
$root = Split-Path -Parent $workerDir
$public = Join-Path $workerDir "public"

New-Item -ItemType Directory -Force -Path $public | Out-Null

function Copy-Tree {
    param([string]$Source, [string]$Destination)
    if (-not (Test-Path $Source)) {
        throw "Missing asset directory: $Source"
    }
    New-Item -ItemType Directory -Force -Path $Destination | Out-Null
    robocopy $Source $Destination /E /NFL /NDL /NJH /NJS /NP | Out-Null
    # robocopy uses 0-7 for success; 8+ indicates a real failure.
    if ($LASTEXITCODE -ge 8) {
        throw "robocopy failed for $Source -> $Destination (exit $LASTEXITCODE)"
    }
}

Copy-Tree (Join-Path $root "wintr") (Join-Path $public "")
Copy-Tree (Join-Path $root "boards") (Join-Path $public "boards")
Copy-Tree (Join-Path $root "pieces") (Join-Path $public "pieces")
Copy-Tree (Join-Path $root "sounds") (Join-Path $public "sounds")

$count = (Get-ChildItem $public -Recurse -File).Count
$mb = [math]::Round(((Get-ChildItem $public -Recurse -File | Measure-Object Length -Sum).Sum / 1MB), 1)
Write-Host "analysis-worker/public ready: $count files, $mb MB"
