param(
    [string]$OutputDir = 'dist',
    [switch]$SkipValidation
)

$ErrorActionPreference = 'Stop'

function Assert-PathExists {
    param(
        [string]$Path,
        [string]$Label
    )

    if (-not (Test-Path -LiteralPath $Path)) {
        throw "$Label was not found: $Path"
    }
}

function Invoke-NodeSyntaxCheck {
    param(
        [string]$NodeExe,
        [string]$FilePath
    )

    & $NodeExe --check $FilePath
    if ($LASTEXITCODE -ne 0) {
        throw "Syntax check failed for $FilePath"
    }
}

$root = $PSScriptRoot
$manifestPath = Join-Path $root 'manifest.json'

Assert-PathExists -Path $manifestPath -Label 'manifest.json'

$manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
$version = [string]$manifest.version

if ([string]::IsNullOrWhiteSpace($version)) {
    throw 'The manifest version is empty.'
}

if ($version -notmatch '^\d+\.\d+\.\d+$') {
    throw "The manifest version must use semantic versioning (x.y.z). Current value: $version"
}

$packageName = "nblm-toolkit-for-notebooklm-v$version"
$outputPath = Join-Path $root $OutputDir
$stagingPath = Join-Path $outputPath "_stage_$packageName"
$zipPath = Join-Path $outputPath "$packageName.zip"

$runtimeItems = @(
    '_locales',
    'icons',
    'background.js',
    'content.js',
    'help.css',
    'help.html',
    'help.js',
    'locale-utils.js',
    'manifest.json',
    'popup.css',
    'popup.html',
    'popup.js',
    'styles.css'
)

$jsFilesToValidate = @(
    'background.js',
    'content.js',
    'help.js',
    'locale-utils.js',
    'popup.js'
)

$requiredLocales = @(
    'es',
    'en'
)

if (-not $SkipValidation) {
    $nodeExe = (Get-Command node -ErrorAction Stop).Source

    foreach ($item in $runtimeItems) {
        Assert-PathExists -Path (Join-Path $root $item) -Label 'Required release item'
    }

    foreach ($locale in $requiredLocales) {
        Assert-PathExists -Path (Join-Path $root "_locales\$locale\messages.json") -Label "Required locale ($locale)"
    }

    if ($manifest.manifest_version -ne 3) {
        throw "Only Manifest V3 packages are supported by this release script. Current value: $($manifest.manifest_version)"
    }

    if ($manifest.default_locale -ne 'es') {
        throw "Unexpected default locale. Expected 'es' but found '$($manifest.default_locale)'."
    }

    if (-not $manifest.background.service_worker) {
        throw 'background.service_worker is missing from manifest.json.'
    }

    if (-not $manifest.content_scripts -or $manifest.content_scripts.Count -lt 1) {
        throw 'manifest.json must include at least one content script.'
    }

    foreach ($file in $jsFilesToValidate) {
        Invoke-NodeSyntaxCheck -NodeExe $nodeExe -FilePath (Join-Path $root $file)
    }
}

New-Item -ItemType Directory -Path $outputPath -Force | Out-Null

if (Test-Path -LiteralPath $stagingPath) {
    Remove-Item -LiteralPath $stagingPath -Recurse -Force
}

if (Test-Path -LiteralPath $zipPath) {
    Remove-Item -LiteralPath $zipPath -Force
}

New-Item -ItemType Directory -Path $stagingPath -Force | Out-Null

foreach ($item in $runtimeItems) {
    $sourcePath = Join-Path $root $item
    $destinationPath = Join-Path $stagingPath $item
    $destinationParent = Split-Path -Parent $destinationPath

    if ($destinationParent -and -not (Test-Path -LiteralPath $destinationParent)) {
        New-Item -ItemType Directory -Path $destinationParent -Force | Out-Null
    }

    Copy-Item -LiteralPath $sourcePath -Destination $destinationPath -Recurse -Force
}

Compress-Archive -Path (Join-Path $stagingPath '*') -DestinationPath $zipPath -Force
Remove-Item -LiteralPath $stagingPath -Recurse -Force

Add-Type -AssemblyName System.IO.Compression.FileSystem
$zipArchive = [System.IO.Compression.ZipFile]::OpenRead((Resolve-Path $zipPath))
$zipEntries = $zipArchive.Entries

try {
    $forbiddenEntries = @(
        'build-release.ps1',
        'generate-locales.js',
        'generate-icons.ps1',
        'generate-bmc-cover.ps1',
        'privacy.html',
        'privacy.css',
        'PRIVACY.md',
        'CHROME_WEB_STORE_LAUNCH.md',
        'store-assets/'
    )

    foreach ($entry in $zipEntries) {
        foreach ($forbidden in $forbiddenEntries) {
            if ($entry.FullName -eq $forbidden -or $entry.FullName.StartsWith($forbidden, [System.StringComparison]::OrdinalIgnoreCase)) {
                throw "The package includes a non-runtime file and is not safe to upload: $($entry.FullName)"
            }
        }
    }

    $entryCount = $zipEntries.Count
    $totalBytes = ($zipEntries | Measure-Object -Property Length -Sum).Sum
} finally {
    $zipArchive.Dispose()
}

Write-Host "Chrome Web Store package created at: $zipPath"
Write-Host "Version: $version"
Write-Host "Entries: $entryCount"
Write-Host "Uncompressed bytes: $totalBytes"
