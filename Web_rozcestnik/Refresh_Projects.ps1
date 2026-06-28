$ErrorActionPreference = "Stop"
$root = [IO.Path]::GetFullPath((Split-Path -Parent $MyInvocation.MyCommand.Path))
$eventsRoot = Join-Path $root "Akce"
$projects = @()
function Get-SongDetail([int]$SongCount) {
    $lastTwo = $SongCount % 100
    $last = $SongCount % 10
    if ($SongCount -eq 1) { return "1 skladba" }
    if (($lastTwo -lt 12 -or $lastTwo -gt 14) -and $last -ge 2 -and $last -le 4) { return "$SongCount skladby" }
    return "$SongCount skladeb"
}
if (Test-Path -LiteralPath $eventsRoot -PathType Container) {
    $directories = Get-ChildItem -LiteralPath $eventsRoot -Directory -Force | Where-Object { -not $_.Name.StartsWith(".") } | Sort-Object Name
    foreach ($directory in $directories) {
        $entryFile = $null
        if (Test-Path -LiteralPath (Join-Path $directory.FullName "index.html") -PathType Leaf) { $entryFile = "index.html" }
        elseif (Test-Path -LiteralPath (Join-Path $directory.FullName "index.php") -PathType Leaf) { $entryFile = "index.php" }
        if (-not $entryFile) { continue }
        $detail = "Otevřít Band Review"
        $metadataPath = Join-Path $directory.FullName "data.json"
        if (Test-Path -LiteralPath $metadataPath -PathType Leaf) {
            try {
                $metadata = Get-Content -LiteralPath $metadataPath -Raw -Encoding UTF8 | ConvertFrom-Json
                $songCount = @($metadata.songs).Count
                $detail = Get-SongDetail $songCount
            }
            catch { }
        }
        $projects += [ordered]@{
            name = $directory.Name
            detail = $detail
            url = "./Akce/$([Uri]::EscapeDataString($directory.Name))/$entryFile"
        }
    }
}
$payload = [ordered]@{ projects = $projects } | ConvertTo-Json -Depth 5
[IO.File]::WriteAllText((Join-Path $root "projects.json"), $payload, [Text.UTF8Encoding]::new($false))
Write-Host "Nalezeno akcí: $($projects.Count)"