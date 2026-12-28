[CmdletBinding(DefaultParameterSetName = 'Local')]
param(
    [Parameter(ParameterSetName = 'Local')]
    [ValidateNotNullOrEmpty()]
    [string] $DatabasePath,

    [Parameter(ParameterSetName = 'Production', Mandatory)]
    [switch] $Production
)

$ErrorActionPreference = 'Stop'
$projectDirectory = Join-Path $PSScriptRoot '../..'

if ($Production) {
    & npm.cmd --prefix $projectDirectory run db:migrate:production
} elseif ($DatabasePath) {
    $DatabasePath = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($DatabasePath)
    & npm.cmd --prefix $projectDirectory run db:migrate -- --database-path $DatabasePath
} else {
    & npm.cmd --prefix $projectDirectory run db:migrate
}
exit $LASTEXITCODE
