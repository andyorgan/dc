# Session-local cooperative coordination only. Not a permission boundary.
Set-StrictMode -Version Latest
$script:leaseActive = $false
function Invoke-QdUatLease {
    [CmdletBinding()]
    param([Parameter(Mandatory)][scriptblock]$Body)
    if ($script:leaseActive) { throw 'QD_LEASE_NESTED' }
    $mutex = [System.Threading.Mutex]::new($false, 'Local\BYL.QuickDesk.007windows.InteractiveUAT')
    $held = $false
    try {
        try {
            $held = $mutex.WaitOne(0)
        } catch [System.Threading.AbandonedMutexException] {
            # Windows transfers ownership on abandonment. Do not run the body.
            $held = $true
            throw 'QD_LEASE_ABANDONED_REVIEW_REQUIRED'
        }
        if (-not $held) { throw 'QD_LEASE_BUSY' }
        $script:leaseActive = $true
        & $Body
    } finally {
        if ($held) {
            $script:leaseActive = $false
            try { $mutex.ReleaseMutex() } finally { $mutex.Dispose() }
        } else {
            $mutex.Dispose()
        }
    }
}
Export-ModuleMember -Function Invoke-QdUatLease
