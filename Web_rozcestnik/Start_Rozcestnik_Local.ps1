param([int]$Port = 8000, [switch]$NoBrowser)

$ErrorActionPreference = "Stop"
$root = [IO.Path]::GetFullPath((Split-Path -Parent $MyInvocation.MyCommand.Path))
$listener = $null
$selectedPort = $Port

foreach ($candidate in $Port..($Port + 10)) {
    try {
        $listener = [Net.Sockets.TcpListener]::new(
            [Net.IPAddress]::Loopback,
            $candidate
        )
        $listener.Start()
        $selectedPort = $candidate
        break
    }
    catch {
        if ($listener) {
            $listener.Stop()
            $listener = $null
        }
    }
}

if (-not $listener) {
    Write-Host "No free local port was found in range $Port-$($Port + 10)."
    Read-Host "Press Enter to close"
    exit 1
}

$url = "http://127.0.0.1:$selectedPort/index.html"
Write-Host "Band Review server: $url"
Write-Host "Close this window to stop the server."
if (-not $NoBrowser) { Start-Process $url }

$mimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".js" = "text/javascript; charset=utf-8"
    ".css" = "text/css; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".txt" = "text/plain; charset=utf-8"
    ".flac" = "audio/flac"
    ".ogg" = "audio/ogg"
    ".wav" = "audio/wav"
}

function Write-ResponseHeader {
    param(
        [IO.Stream]$Stream,
        [int]$Status,
        [string]$Reason,
        [string]$ContentType,
        [long]$ContentLength
    )
    $header = "HTTP/1.1 $Status $Reason`r`n" +
        "Content-Type: $ContentType`r`n" +
        "Content-Length: $ContentLength`r`n" +
        "Cache-Control: no-cache`r`n" +
        "Connection: close`r`n`r`n"
    $bytes = [Text.Encoding]::ASCII.GetBytes($header)
    $Stream.Write($bytes, 0, $bytes.Length)
}

try {
    while ($true) {
        $client = $listener.AcceptTcpClient()
        try {
            $stream = $client.GetStream()
            $reader = [IO.StreamReader]::new(
                $stream,
                [Text.Encoding]::ASCII,
                $false,
                1024,
                $true
            )
            $requestLine = $reader.ReadLine()
            while ($reader.ReadLine()) { }
            if (-not $requestLine) { continue }

            $parts = $requestLine.Split(" ")
            if ($parts.Length -lt 2 -or $parts[0] -ne "GET") {
                Write-ResponseHeader $stream 405 "Method Not Allowed" "text/plain" 0
                continue
            }

            $requestPath = [Uri]::UnescapeDataString($parts[1].Split("?")[0])
            if ($requestPath -eq "/") { $requestPath = "/index.html" }
            $relative = $requestPath.TrimStart("/").Replace("/", [IO.Path]::DirectorySeparatorChar)
            $filePath = [IO.Path]::GetFullPath((Join-Path $root $relative))
            if (-not $filePath.StartsWith($root, [StringComparison]::OrdinalIgnoreCase)) {
                Write-ResponseHeader $stream 403 "Forbidden" "text/plain" 0
                continue
            }
            if (-not [IO.File]::Exists($filePath)) {
                Write-ResponseHeader $stream 404 "Not Found" "text/plain" 0
                continue
            }

            $extension = [IO.Path]::GetExtension($filePath).ToLowerInvariant()
            $contentType = $mimeTypes[$extension]
            if (-not $contentType) { $contentType = "application/octet-stream" }
            $file = [IO.File]::OpenRead($filePath)
            try {
                Write-ResponseHeader $stream 200 "OK" $contentType $file.Length
                $file.CopyTo($stream, 1048576)
            }
            finally {
                $file.Dispose()
            }
        }
        catch {
            Write-Warning $_.Exception.Message
        }
        finally {
            $client.Close()
        }
    }
}
finally {
    $listener.Stop()
}
