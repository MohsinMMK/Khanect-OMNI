# Node Drain Resilience Test (PowerShell)
# Equivalent to node-drain-test.sh for Windows environments

param(
    [Parameter(Mandatory=$true)]
    [ValidateSet("staging","production")]
    [string]$Environment,

    [Parameter(Mandatory=$true)]
    [string]$NodeName
)

$ErrorActionPreference = "Continue"

if ($Environment -eq "staging") {
    $WebUrl = "https://omni-staging.khanect.com/"
    $BackendUrl = "https://api-staging.khanect.com/__encore/healthz"
    $Namespace = "apps-staging"
} else {
    $WebUrl = "https://omni.khanect.com/"
    $BackendUrl = "https://api.khanect.com/__encore/healthz"
    $Namespace = "apps-production"
}

$LogFile = Join-Path (Get-Location) "downtime-$(Get-Date -Format 'yyyyMMdd-HHmmss').log"
$EvidenceDir = ".planning/phases/04-pilot-hardening/evidence"

Write-Host "=== Node Drain Resilience Test ==="
Write-Host "Environment: $Environment"
Write-Host "Node: $NodeName"
Write-Host "Web URL: $WebUrl"
Write-Host "Backend URL: $BackendUrl"
Write-Host "Namespace: $Namespace"
Write-Host "Log file: $LogFile"
Write-Host ""

# Start background monitor job
$MonitorJob = Start-Job -ScriptBlock {
    param($WebUrl, $BackendUrl, $LogFile)
    "timestamp,web_status,backend_status" | Out-File -FilePath $LogFile -Encoding utf8
    while ($true) {
        $ts = (Get-Date -Format "o")
        try {
            $webResp = Invoke-WebRequest -Uri $WebUrl -UseBasicParsing -TimeoutSec 10 -ErrorAction Stop
            $webStatus = $webResp.StatusCode
        } catch {
            $webStatus = if ($_.Exception.Response) { [int]$_.Exception.Response.StatusCode } else { 0 }
        }
        try {
            $backendResp = Invoke-WebRequest -Uri $BackendUrl -UseBasicParsing -TimeoutSec 10 -ErrorAction Stop
            $backendStatus = $backendResp.StatusCode
        } catch {
            $backendStatus = if ($_.Exception.Response) { [int]$_.Exception.Response.StatusCode } else { 0 }
        }
        "$ts,$webStatus,$backendStatus" | Out-File -FilePath $LogFile -Append -Encoding utf8
        Start-Sleep -Seconds 5
    }
} -ArgumentList $WebUrl, $BackendUrl, $LogFile

function Stop-Monitor {
    if ($MonitorJob -and $MonitorJob.State -eq "Running") {
        Stop-Job $MonitorJob -ErrorAction SilentlyContinue
        Remove-Job $MonitorJob -ErrorAction SilentlyContinue
    }
}

# Baseline
Start-Sleep -Seconds 5

Write-Host "Draining node $NodeName..."
$drainResult = & kubectl drain $NodeName --ignore-daemonsets --delete-emptydir-data --force --grace-period=30 --timeout=120s 2>&1
$drainExit = $LASTEXITCODE
Write-Host ($drainResult -join "`n")
if ($drainExit -ne 0) {
    Write-Host "WARNING: kubectl drain exited with code $drainExit (expected if PDBs block eviction)"
}

Write-Host "Waiting for web-vite pods to be ready..."
kubectl wait --for=condition=ready pod -l app=web -n $Namespace --timeout=120s 2>&1
Write-Host "Waiting for backend pods to be ready..."
kubectl wait --for=condition=ready pod -l app.kubernetes.io/name=backend -n $Namespace --timeout=120s 2>&1

Write-Host "Uncordoning node $NodeName..."
kubectl uncordon $NodeName 2>&1

# Give monitor time to catch recovery
Start-Sleep -Seconds 5
Stop-Monitor

# Parse downtime
$rows = Get-Content $LogFile | Select-Object -Skip 1
$firstFail = $null
$lastFail = $null
foreach ($row in $rows) {
    $parts = $row -split ","
    $web = $parts[1]
    $backend = $parts[2]
    if ($web -ne "200" -or $backend -ne "200") {
        if (-not $firstFail) { $firstFail = $parts[0] }
        $lastFail = $parts[0]
    }
}

New-Item -ItemType Directory -Path $EvidenceDir -Force | Out-Null
$evidenceFile = Join-Path (Get-Location) ".planning/phases/04-pilot-hardening/evidence/node-drain-$Environment-$(Get-Date -Format 'yyyyMMdd-HHmmss').log"
Copy-Item $LogFile $evidenceFile -Force

Write-Host ""
Write-Host "=== Test Complete ==="
Write-Host "Evidence saved: $evidenceFile"

if ($firstFail -and $lastFail) {
    Write-Host "Downtime window: $firstFail to $lastFail"
} else {
    Write-Host "No downtime detected"
}

Write-Host ""
Write-Host "Log summary (first 10):"
Get-Content $LogFile | Select-Object -First 10
Write-Host "..."
Write-Host "Log summary (last 10):"
Get-Content $LogFile | Select-Object -Last 10
