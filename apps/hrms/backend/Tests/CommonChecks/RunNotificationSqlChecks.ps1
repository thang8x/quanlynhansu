param([string]$SqlVersion = '15.0')
$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$sqlLocalDb = (Get-Command SqlLocalDB.exe -ErrorAction Stop).Source
$testInstance = 'CodexHrmsNotify_' + [guid]::NewGuid().ToString('N')
if (-not $testInstance.StartsWith('CodexHrmsNotify_')) { throw 'Invalid test instance name.' }
$outputDirectory = Join-Path $repoRoot 'bin/NotificationSqlChecks'
$created = $false
$previousConnection = $env:HRMS_NOTIFICATION_SQL_TEST_CONNECTION
$testExitCode = 1
Push-Location $repoRoot
try {
    & dotnet build (Join-Path $PSScriptRoot 'CommonChecks.csproj') -o $outputDirectory -p:NuGetAudit=false -v quiet
    if ($LASTEXITCODE -ne 0) { throw 'Build failed.' }
    & $sqlLocalDb create $testInstance $SqlVersion -s
    if ($LASTEXITCODE -ne 0) { throw 'Cannot create isolated LocalDB instance.' }
    $created = $true
    & $sqlLocalDb info $testInstance
    $env:HRMS_NOTIFICATION_SQL_TEST_CONNECTION = "Server=(localdb)\$testInstance;Initial Catalog=tempdb;Integrated Security=true;TrustServerCertificate=true;Pooling=false"
    & dotnet (Join-Path $outputDirectory 'CommonChecks.dll') --notification-sql
    $testExitCode = $LASTEXITCODE
} finally {
    $env:HRMS_NOTIFICATION_SQL_TEST_CONNECTION = $previousConnection
    if ($created) {
        & $sqlLocalDb stop $testInstance -k
        & $sqlLocalDb delete $testInstance
    }
    Pop-Location
}
exit $testExitCode
