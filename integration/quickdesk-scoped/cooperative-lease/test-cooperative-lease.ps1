param([switch]$Contender)
$ErrorActionPreference = 'Stop'
Import-Module (Join-Path $PSScriptRoot 'CooperativeLease.psm1') -Force
if ($Contender) {
    try { Invoke-QdUatLease { throw 'UNEXPECTED_BODY' }; exit 3 }
    catch {
        if ($_.Exception.Message -eq 'QD_LEASE_BUSY') {
            Write-Output 'CONTENTION_PASS'; exit 0
        }
        throw
    }
}
$engine = (Get-Process -Id $PID).Path
Invoke-QdUatLease {
    $out = & $engine -NoProfile -NonInteractive -File $PSCommandPath -Contender
    if ($LASTEXITCODE -ne 0 -or $out -ne 'CONTENTION_PASS') { throw 'CONTENTION_FAILED' }
    Write-Output $out
    try { Invoke-QdUatLease { throw 'UNEXPECTED_NESTED_BODY' }; throw 'NESTED_NOT_REJECTED' }
    catch { if ($_.Exception.Message -ne 'QD_LEASE_NESTED') { throw } }
    Write-Output 'NESTED_PASS'
}
try { Invoke-QdUatLease { throw 'SYNTHETIC_BODY_FAILURE' }; throw 'FAILURE_NOT_PROPAGATED' }
catch { if ($_.Exception.Message -ne 'SYNTHETIC_BODY_FAILURE') { throw } }
Write-Output 'BODY_FAILURE_PASS'
Invoke-QdUatLease { Write-Output 'REACQUIRE_PASS' }
Write-Output 'COOPERATIVE_LEASE_TEST_PASS'
