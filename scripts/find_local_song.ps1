param(
    [Parameter(Mandatory = $true)]
    [string]$Query,
    [string[]]$SearchDirs = @(
        "$env:USERPROFILE\Music",
        "$env:USERPROFILE\Downloads"
    )
)

$ErrorActionPreference = 'SilentlyContinue'
$audioExts = @('.flac', '.mp3', '.wav', '.m4a', '.ogg', '.lrc')

Write-Host "Searching for '$Query' in: $($SearchDirs -join ', ')" -ForegroundColor Cyan

$matches = foreach ($dir in $SearchDirs) {
    if (Test-Path -LiteralPath $dir) {
        Get-ChildItem -LiteralPath $dir -Recurse -File -Depth 4 | Where-Object {
            ($audioExts -contains $_.Extension.ToLower()) -and ($_.Name -match $Query)
        }
    }
}

if (-not $matches) {
    Write-Host "No matching local audio or LRC files found." -ForegroundColor Yellow
    exit 0
}

$matches | Sort-Object Extension, Name | Select-Object FullName, Extension, @{Name = 'SizeMB'; Expression = { [math]::Round($_.Length / 1MB, 2) } } | Format-Table -AutoSize
