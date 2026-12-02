param([int]$TimeoutSeconds = 45, [string[]]$Suite = @(), [string[]]$TestCase = @())

$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
$outputRoot = Join-Path $repoRoot 'bin/ProjectReviewChecks'
New-Item -ItemType Directory -Path $outputRoot -Force | Out-Null
$results = [Collections.Generic.List[object]]::new()
if ($Suite.Count -gt 0 -and (Test-Path (Join-Path $outputRoot 'results.json'))) {
    foreach ($previous in (Get-Content -Raw -LiteralPath (Join-Path $outputRoot 'results.json') | ConvertFrom-Json)) {
        if ($previous.Suite -notin $Suite -or ($TestCase.Count -gt 0 -and $previous.Case -notin $TestCase -and $previous.Case -ne 'build')) {
            $results.Add($previous)
        }
    }
}
Push-Location $repoRoot
try {
    $projects = Get-ChildItem -LiteralPath $PSScriptRoot -Filter '*.csproj' -Recurse | Sort-Object FullName
    if ($Suite.Count -gt 0) { $projects = $projects | Where-Object { $_.BaseName -in $Suite } }
    foreach ($project in $projects) {
        $name = $project.BaseName
        $directory = Join-Path $outputRoot $name
        New-Item -ItemType Directory -Path $directory -Force | Out-Null
        & dotnet build $project.FullName -o $directory -p:NuGetAudit=false -v quiet *> (Join-Path $directory 'build.log')
        if ($LASTEXITCODE -ne 0) {
            $results.Add([pscustomobject]@{ Suite=$name; Case='build'; Status='FAIL'; ExitCode=$LASTEXITCODE })
            Write-Output "BUILD FAIL $name"
            continue
        }
        $cases = @('default')
        if ($name -eq 'XepCaChecks') {
            $cases += @('--rotation-checks','--administrative-time-checks','--leave-history-checks','--leave-checks',
                '--attendance-preview-checks','--ky-cham-cong-checks','--ngay-le-checks','--may-cham-cong-checks')
        }
        if ($name -eq 'LeaveApprovalChecks') { $cases += '--shift-query' }
        if ($TestCase.Count -gt 0) { $cases = $cases | Where-Object { $_ -in $TestCase } }
        foreach ($case in $cases) {
            $arguments = @((Join-Path $directory ($name + '.dll')))
            if ($case -ne 'default') { $arguments += $case }
            $logName = $case.TrimStart('-')
            $process = Start-Process -FilePath dotnet -ArgumentList $arguments -WorkingDirectory $repoRoot -WindowStyle Hidden -PassThru `
                -RedirectStandardOutput (Join-Path $directory ($logName + '.log')) -RedirectStandardError (Join-Path $directory ($logName + '.error.log'))
            $null = $process.Handle
            if (-not $process.WaitForExit($TimeoutSeconds * 1000)) {
                Stop-Process -Id $process.Id -Force
                $errorLog = Join-Path $directory ($logName + '.error.log')
                $crashed = (Test-Path -LiteralPath $errorLog) -and (Select-String -LiteralPath $errorLog -Pattern 'Unhandled exception' -Quiet)
                $status = if ($crashed) { 'FAIL' } else { 'TIMEOUT' }
                $code = -1
            } else {
                $process.WaitForExit()
                $process.Refresh()
                $status = if ($process.ExitCode -eq 0) { 'PASS' } else { 'FAIL' }
                $code = $process.ExitCode
            }
            $results.Add([pscustomobject]@{ Suite=$name; Case=$case; Status=$status; ExitCode=$code })
            Write-Output "$status $name $case"
        }
    }
} finally {
    Pop-Location
    $results | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath (Join-Path $outputRoot 'results.json') -Encoding utf8
}
if ($results.Where({ $_.Status -ne 'PASS' }).Count -gt 0) { exit 1 }
