param([string]$SqlVersion = '15.0')
$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$sqlLocalDb = (Get-Command SqlLocalDB.exe -ErrorAction Stop).Source
$testInstance = 'CodexHrmsManual_' + [guid]::NewGuid().ToString('N')
if (-not $testInstance.StartsWith('CodexHrmsManual_')) { throw 'Invalid test instance name.' }
$outputDirectory = Join-Path $repoRoot 'bin/ManualAssignmentSqlChecks'
$created = $false
$previousConnection = $env:HRMS_MANUAL_SQL_TEST_CONNECTION
$testExitCode = 1
Push-Location $repoRoot
try {
    & dotnet build (Join-Path $PSScriptRoot 'ManualAssignmentChecks.csproj') -o $outputDirectory -p:NuGetAudit=false -v quiet
    if ($LASTEXITCODE -ne 0) { throw 'Build failed.' }
    & $sqlLocalDb create $testInstance $SqlVersion -s
    if ($LASTEXITCODE -ne 0) { throw 'Cannot create isolated LocalDB instance.' }
    $created = $true
    & $sqlLocalDb info $testInstance
    $env:HRMS_MANUAL_SQL_TEST_CONNECTION = "Server=(localdb)\$testInstance;Initial Catalog=tempdb;Integrated Security=true;TrustServerCertificate=true;Pooling=false"
    & dotnet (Join-Path $outputDirectory 'ManualAssignmentChecks.dll') --sql
    $testExitCode = $LASTEXITCODE
} finally {
    $env:HRMS_MANUAL_SQL_TEST_CONNECTION = $previousConnection
    if ($created) {
        & $sqlLocalDb stop $testInstance -k
        & $sqlLocalDb delete $testInstance
    }
    Pop-Location
}
exit $testExitCode
