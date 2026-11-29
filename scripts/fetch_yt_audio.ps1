param(
    [Parameter(Mandatory = $true)]
    [string]$Url,

    [Parameter(Mandatory = $false)]
    [string]$OutMp3 = '',

    [switch]$MetadataOnly
)

$ErrorActionPreference = 'Stop'

$ytdlp = Get-Command yt-dlp -ErrorAction SilentlyContinue
if (-not $ytdlp) {
    Write-Error "yt-dlp not found. Install via: winget install yt-dlp.yt-dlp   (or)   pip install -U yt-dlp"
    exit 2
}

$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
$jsArgs = @()
if ($nodeCmd) {
    $jsArgs = @('--js-runtimes', 'node')
}

# Always fetch clean metadata first so we can auto-match local library + LRCLIB + auto-detect style
$prevEAPMeta = $ErrorActionPreference
$ErrorActionPreference = 'Continue'
$metaRaw = & yt-dlp --no-playlist --no-update @jsArgs --skip-download --print "%(title)s`t%(uploader)s`t%(duration)s" $Url 2>$null
$metaExit = $LASTEXITCODE
$ErrorActionPreference = $prevEAPMeta
if ($metaExit -ne 0 -or -not $metaRaw) {
    Write-Error "Could not read YouTube metadata for: $Url"
    exit 3
}

$parts = ($metaRaw | Select-Object -First 1) -split "`t"
$title = if ($parts.Length -ge 1) { $parts[0] } else { '' }
$uploader = if ($parts.Length -ge 2) { $parts[1] } else { '' }
$durationSec = if ($parts.Length -ge 3) { [double]$parts[2] } else { 0 }

$metaObj = [ordered]@{
    url         = $Url
    title       = $title
    uploader    = $uploader
    durationSec = $durationSec
    downloaded  = $false
    outMp3      = $OutMp3
    note        = ''
}

if ($MetadataOnly -or -not $OutMp3) {
    $metaObj.note = 'Metadata extracted. Check local library with find_local_song.ps1 first before downloading.'
    $metaObj | ConvertTo-Json -Depth 3
    exit 0
}

$ffmpeg = Get-Command ffmpeg -ErrorAction SilentlyContinue
if (-not $ffmpeg) {
    Write-Error "ffmpeg not found. Install via: winget install Gyan.FFmpeg"
    exit 4
}

$outDir = Split-Path -Parent $OutMp3
if ($outDir) { New-Item -ItemType Directory -Force -Path $outDir | Out-Null }
$outTemplate = $OutMp3 -replace '\.mp3$', '.%(ext)s'

# Official documented yt-dlp audio extraction (never bypasses CAPTCHAs or access controls)
$prevEAP = $ErrorActionPreference
$ErrorActionPreference = 'Continue'
$dlOutput = & yt-dlp --no-playlist @jsArgs -x --audio-format mp3 --audio-quality 0 -o $outTemplate $Url 2>&1
$dlExit = $LASTEXITCODE
$ErrorActionPreference = $prevEAP

if ($dlExit -eq 0 -and (Test-Path -LiteralPath $OutMp3)) {
    $metaObj.downloaded = $true
    $metaObj.note = 'Downloaded 320kbps MP3 cleanly via yt-dlp.'
    $metaObj | ConvertTo-Json -Depth 3
    exit 0
}

$errText = ($dlOutput | Out-String)
if ($errText -match 'HTTP Error 403' -or $errText -match 'older than 90 days') {
    $metaObj.note = 'YouTube returned HTTP 403. Try updating yt-dlp (`pip install -U yt-dlp` or `yt-dlp -U`), use a local .mp3/.flac file, or render silent with LRC sync for native TikTok sound.'
} else {
    $metaObj.note = 'yt-dlp could not download audio for this URL. Use a local audio file or render silent with LRCLIB sync for native TikTok sound.'
}

$metaObj | ConvertTo-Json -Depth 3
exit 1
