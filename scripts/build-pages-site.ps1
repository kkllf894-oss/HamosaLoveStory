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
$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
$site=Join-Path $root 'PagesSite'
$out=Join-Path $site 'build'
$jsOut=Join-Path $out 'assets/js'
$cssOut=Join-Path $out 'assets/css'
New-Item -ItemType Directory -Force $jsOut,$cssOut | Out-Null
Copy-Item (Join-Path $site 'js/login.js') $jsOut -Force
Copy-Item (Join-Path $site 'js/auth-guard.js') $jsOut -Force
Copy-Item (Join-Path $site 'css/login.css') $cssOut -Force
Copy-Item (Join-Path $site 'login.html') $out -Force
Get-ChildItem $out -Filter '*.html' | Where-Object { $_.Name -notin @('login.html','app.html') } | ForEach-Object {
  $html=Get-Content -Raw $_.FullName
  if($html -notmatch 'auth-guard.js') { $html=$html.Replace('</body>','<script src="assets/js/auth-guard.js" defer></script></body>'); [System.IO.File]::WriteAllText($_.FullName, $html, [System.Text.UTF8Encoding]::new($false)) }
}
$indexRedirect = '<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=login.html"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hamosa</title></head><body><script>location.replace("login.html")</script><a href="login.html">Continue</a></body></html>'
[System.IO.File]::WriteAllText((Join-Path $out 'index.html'), $indexRedirect, [System.Text.UTF8Encoding]::new($false))
$app=Join-Path $output 'app.html'
Copy-Item (Join-Path $pagesSource 'app.html') $output -Force
Copy-Item (Join-Path $pagesSource 'js/app-shell.js') $jsOutput -Force
Copy-Item (Join-Path $pagesSource 'js/song-shell-bridge.js') $jsOutput -Force
$mp3=Get-ChildItem (Join-Path $pagesSource 'assets/music') -Filter '*.mp3' | Select-Object -First 1
if(-not $mp3){throw 'Approved MP3 is missing from PagesSite assets.'}
Copy-Item $mp3.FullName (Join-Path $musicOutput 'our-song.mp3') -Force
Get-ChildItem $musicOutput -File | Where-Object Name -ne 'our-song.mp3' | Remove-Item -Force
$song=Join-Path $output 'song.html'
$h=Get-Content -Raw $song
$h=$h.Replace('<script src="assets/js/song-player.js" defer></script>','<script src="assets/js/song-shell-bridge.js" defer></script>')
$h=[regex]::Replace($h,'<audio id="song-audio"[^>]*></audio>','')
[System.IO.File]::WriteAllText($song,$h,[System.Text.UTF8Encoding]::new($false))
$index='<meta http-equiv="refresh" content="0;url=app.html"><script>location.replace("app.html")</script>'
[System.IO.File]::WriteAllText((Join-Path $output 'index.html'),"<!doctype html><html><head><meta charset=`"utf-8`">$index<title>Hamosa</title></head><body><a href=`"app.html`">Enter</a></body></html>",[System.Text.UTF8Encoding]::new($false))
