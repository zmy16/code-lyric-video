param(
    [Parameter(Mandatory = $true)]
    [string]$TargetDir,

    [Parameter(Mandatory = $false)]
    [ValidateSet(
        'midnight-velvet',
        'noir-zen',
        'cyber-tokyo',
        'crimson-crash',
        'crt-hacker',
        'arctic-frost',
        'amber-vinyl',
        'neovim-ghost',
        'emerald-rain',
        'sakura-dream'
    )]
    [string]$StylePreset = 'midnight-velvet'
)

$ErrorActionPreference = 'Stop'
$SkillRoot = Split-Path -Parent $PSScriptRoot
$TemplateDir = Join-Path $SkillRoot "resources\template"

if (-not (Test-Path -LiteralPath $TemplateDir)) {
    throw "Template directory not found at $TemplateDir"
}

New-Item -ItemType Directory -Force -Path $TargetDir | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $TargetDir "public") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $TargetDir "out") | Out-Null

Copy-Item -Path (Join-Path $TemplateDir "*") -Destination $TargetDir -Recurse -Force

# Pre-configure chosen stylePreset in src/Root.tsx
$RootPath = Join-Path $TargetDir "src\Root.tsx"
if (Test-Path -LiteralPath $RootPath) {
    $rootContent = Get-Content -LiteralPath $RootPath -Raw
    $rootContent = $rootContent -replace "const MAIN_STYLE: StylePresetId = MAIN_SONG\.defaultStylePreset \?\? 'midnight-velvet';", "const MAIN_STYLE: StylePresetId = MAIN_SONG.defaultStylePreset ?? '$StylePreset';"
    Set-Content -LiteralPath $RootPath -Value $rootContent -NoNewline
}

Write-Host "Scaffolded code-lyric-video V7.0 (10-Style Cinema Pack) at: $TargetDir" -ForegroundColor Green
Write-Host "Selected Style Preset: $StylePreset" -ForegroundColor Magenta
Write-Host "Available 10 Styles:" -ForegroundColor Cyan
Write-Host "  01 midnight-velvet | 02 noir-zen      | 03 cyber-tokyo  | 04 crimson-crash | 05 crt-hacker"
Write-Host "  06 arctic-frost    | 07 amber-vinyl   | 08 neovim-ghost | 09 emerald-rain  | 10 sakura-dream"
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. cd `"$TargetDir`""
Write-Host "  2. npm install --no-audit --no-fund"
Write-Host "  3. Edit src/song.ts (follow references/style-catalog.md) & place audio in public/song.mp3"
Write-Host "  4. npm run studio   (or)   npx remotion render MainComposition out/raw.mp4"
