# Stability phase: runs one suite N times on the unchanged app and saves one JSON report per run.
# Every run starts from an empty database (global setup).
# Usage: powershell -ExecutionPolicy Bypass -File scripts\stability.ps1 -Project case1
param(
  [Parameter(Mandatory = $true)][ValidateSet('case1', 'case2')][string]$Project,
  [int]$Runs = 20
)

$dir = "results/stability/$Project"
New-Item -ItemType Directory -Force -Path $dir | Out-Null

for ($i = 1; $i -le $Runs; $i++) {
  $env:PLAYWRIGHT_JSON_OUTPUT_FILE = Join-Path $dir ('run-{0:D2}.json' -f $i)
  Write-Host ('{0} run {1}/{2} started {3:HH:mm:ss}' -f $Project, $i, $Runs, (Get-Date))
  npx playwright test --project=$Project --reporter=json | Out-Null
}

Remove-Item Env:PLAYWRIGHT_JSON_OUTPUT_FILE
Write-Host ('Finished {0:HH:mm:ss}. Analyse with: node scripts/stability.mjs {1}' -f (Get-Date), $dir)
