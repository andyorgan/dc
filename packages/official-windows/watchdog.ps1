$ErrorActionPreference = 'Continue'
$DcCmd = Join-Path $env:LOCALAPPDATA 'BYL-Official-DC-AlwaysOn\npm-0.3.3\desktop-commander.cmd'
$LogDir = Join-Path $env:LOCALAPPDATA 'BYL-Official-DC-AlwaysOn\logs'
$LogFile = Join-Path $LogDir 'watchdog.log'
$AuthHold = Join-Path $LogDir 'auth-required-v23.txt'
$SessionPath = Join-Path $env:USERPROFILE '.desktop-commander-device\device.json'
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null

function Write-Log([string]$Message) {
    $ts = Get-Date -Format 'yyyy-MM-dd HH:mm:ss'
    Add-Content -Path $LogFile -Value "[$ts] $Message"
}
function Get-DcRemoteProcess {
    $nodes = @(Get-CimInstance Win32_Process -Filter "Name='node.exe'" -ErrorAction Stop)
    $remote = @($nodes | Where-Object { $_.CommandLine -and $_.CommandLine -match '@wonderwhy-er[\\/]desktop-commander[\\/]dist[\\/]index\.js"? remote' })
    $sessionId = (Get-Process -Id $PID -ErrorAction Stop).SessionId
    if ($remote.Count -eq 0 -and @($nodes | Where-Object { $_.SessionId -eq $sessionId -and -not $_.CommandLine }).Count -gt 0) {
        throw 'Official DC process inventory incomplete; no automatic launch'
    }
    $remote
}
function Test-PersistedSession {
    if (-not (Test-Path $SessionPath)) { return $false }
    try { $j = Get-Content $SessionPath -Raw | ConvertFrom-Json; return [bool]($j.deviceId -and $j.session) }
    catch { return $false }
}
function Get-SessionStamp {
    if (-not (Test-Path $SessionPath)) { return 0 }
    try { return (Get-Item $SessionPath).LastWriteTimeUtc.Ticks } catch { return 0 }
}
function Test-AuthFailure([string]$Stdout,[string]$Stderr) {
    $text = ''
    foreach($f in @($Stdout,$Stderr)) { if(Test-Path $f) { $text += "`n" + ((Get-Content $f -Tail 120 -ErrorAction SilentlyContinue) -join "`n") } }
    return [bool]($text -match 'Invalid Refresh Token|Already Used|device authorization|Device code|authorization.*expired|AUTH_REQUIRED')
}

Write-Log ('V2.3 watchdog started; persisted_session=' + (Test-PersistedSession))
while ($true) {
    try {
        $existing = @(Get-DcRemoteProcess)
        if ($existing.Count -gt 0) { Start-Sleep -Seconds 10; continue }
        if (Test-Path -LiteralPath $AuthHold -ErrorAction Stop) {
            Start-Sleep -Seconds 30; continue
        }
        if (-not (Test-PersistedSession)) {
            Write-Log 'SAFE_HOLD persisted session missing; manual authorization required'
            Start-Sleep -Seconds 30; continue
        }
        $stamp = Get-SessionStamp
        $stdout = Join-Path $LogDir 'remote-current.out.log'
        $stderr = Join-Path $LogDir 'remote-current.err.log'
        Remove-Item $stdout,$stderr -Force -ErrorAction SilentlyContinue
        Write-Log 'starting managed DC remote --persist-session'
        $child = Start-Process -FilePath $DcCmd -ArgumentList @('remote','--persist-session') -WindowStyle Hidden -PassThru -RedirectStandardOutput $stdout -RedirectStandardError $stderr -ErrorAction Stop
        Write-Log "started pid=$($child.Id)"
        $child.WaitForExit()
        Write-Log "child exited code=$($child.ExitCode)"
        if (Test-AuthFailure $stdout $stderr) {
            try { Set-Content -LiteralPath $AuthHold -Value "AUTH_REQUIRED $(Get-Date -Format o)" -Encoding UTF8 -ErrorAction Stop }
            catch { Write-Log 'AUTH_REQUIRED marker write failed; manual recovery required'; while ($true) { Start-Sleep -Seconds 30 } }
            Write-Log 'AUTH_REQUIRED SAFE_HOLD; local authorization and explicit hold clearance required'
            Start-Sleep -Seconds 30
            continue
        }
    } catch { Write-Log "watchdog error: $($_.Exception.Message)" }
    Start-Sleep -Seconds 30
}
