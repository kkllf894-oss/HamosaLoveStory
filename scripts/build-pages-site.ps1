$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path -Parent $PSScriptRoot
$pagesSource = Join-Path $projectRoot 'PagesSite'
$output = Join-Path $pagesSource 'build'
$cssOutput = Join-Path $output 'assets/css'
$jsOutput = Join-Path $output 'assets/js'
$imagesOutput = Join-Path $output 'assets/images'
$musicOutput = Join-Path $output 'assets/music'
$dataOutput = Join-Path $output 'data'

foreach ($directory in @($output, $cssOutput, $jsOutput, $imagesOutput, $musicOutput, $dataOutput)) {
    New-Item -ItemType Directory -Path $directory -Force | Out-Null
}

Get-ChildItem -LiteralPath $pagesSource -Filter '*.html' -File | Copy-Item -Destination $output -Force
Copy-Item -LiteralPath (Join-Path $pagesSource 'data/timeline.json') -Destination $dataOutput -Force
Copy-Item -LiteralPath (Join-Path $pagesSource 'assets/css/pages.css') -Destination $cssOutput -Force
Copy-Item -LiteralPath (Join-Path $pagesSource 'assets/js/timeline-static.js') -Destination $jsOutput -Force

$safeCss = @('site.css', 'timeline.css', 'gallery.css', 'song.css', 'letter.css', 'personal-touch.css', 'love-words.css')
$safeJs = @('welcome.js', 'gallery.js', 'song-player.js', 'letter.js')
foreach ($file in $safeCss) {
    Copy-Item -LiteralPath (Join-Path $projectRoot "wwwroot/css/$file") -Destination $cssOutput -Force
}
foreach ($file in $safeJs) {
    Copy-Item -LiteralPath (Join-Path $projectRoot "wwwroot/js/$file") -Destination $jsOutput -Force
}
function Copy-TreeContents([string]$source, [string]$destination, [string]$label) {
    $absoluteSource = [IO.Path]::GetFullPath($source)
    if (-not (Test-Path -LiteralPath $absoluteSource -PathType Container)) {
        throw "$label source directory is missing: $absoluteSource"
    }
    $items = @(Get-ChildItem -LiteralPath $absoluteSource -Force)
    if ($items.Count -eq 0) {
        Write-Warning "$label source directory is empty: $absoluteSource"
        return 0
    }
    foreach ($item in $items) {
        Copy-Item -LiteralPath $item.FullName -Destination $destination -Recurse -Force
    }
    return @(Get-ChildItem -LiteralPath $destination -File -Recurse).Count
}
$imageCount = Copy-TreeContents (Join-Path $pagesSource 'assets/images') $imagesOutput 'Images'
$musicCount = Copy-TreeContents (Join-Path $pagesSource 'assets/music') $musicOutput 'Music'
Set-Content -LiteralPath (Join-Path $output '.nojekyll') -Value '' -NoNewline

Write-Output "Built public static site at $output"
