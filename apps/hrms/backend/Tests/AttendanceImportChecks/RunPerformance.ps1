param([switch]$Sql)
$ErrorActionPreference = 'Stop'
$project = Join-Path $PSScriptRoot 'AttendanceImportChecks.csproj'
dotnet build $project --no-restore -p:UseAppHost=false -p:OutputPath=bin/Performance/
if ($LASTEXITCODE -ne 0) { throw 'Build failed' }
$testDll = Join-Path $PSScriptRoot 'bin/Performance/AttendanceImportChecks.dll'
foreach ($rowCount in @(10, 10000, 100000, 1000000)) {
    dotnet $testDll --benchmark $rowCount
    if ($LASTEXITCODE -ne 0) { throw 'Parser benchmark failed' }
    if ($Sql) {
        foreach ($batchSize in @(5000, 10000, 20000)) {
            dotnet $testDll --sql-benchmark $rowCount --batch-size $batchSize
            if ($LASTEXITCODE -ne 0) { throw 'SQL benchmark failed' }
        }
    }
}
