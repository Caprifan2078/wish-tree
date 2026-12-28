param(
    [ValidateNotNullOrEmpty()]
    [string] $OutputDirectory
)

$ErrorActionPreference = 'Stop'
$projectDirectory = Join-Path $PSScriptRoot '../..'
$dumpArguments = @()
if ($OutputDirectory) {
    $dumpArguments = @($ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($OutputDirectory))
}

& npm.cmd --prefix $projectDirectory run db:dump -- @dumpArguments
exit $LASTEXITCODE
