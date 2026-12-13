<#
.SYNOPSIS
    Refreshes data/github-stats.js from the GitHub REST API.

.DESCRIPTION
    Writes a static snapshot that the portfolio reads directly. The website never
    calls the GitHub API, so visitors cannot exhaust a rate limit.

    Rate limits: 60 requests/hour per IP unauthenticated, 5,000/hour authenticated.
    Set GITHUB_TOKEN (a fine-grained PAT with public read access) to use the higher
    limit. This script makes two requests per run.

.EXAMPLE
    $env:GITHUB_TOKEN = 'github_pat_...'
    ./scripts/update-github-stats.ps1

.NOTES
    Run from the scheduled GitHub Action in
    .github/workflows/update-github-stats.yml once a day.
#>
[CmdletBinding()]
param(
    [string] $User   = 'ChrisMunnPS',
    [string] $OutFile = (Join-Path (Split-Path -Parent $PSScriptRoot) 'data/github-stats.js')
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$headers = @{
    'Accept'     = 'application/vnd.github+json'
    'User-Agent' = 'chrismunnps-portfolio-stats'
}
if ($env:GITHUB_TOKEN) {
    $headers['Authorization'] = "Bearer $($env:GITHUB_TOKEN)"
}

Write-Verbose "Fetching profile for $User"
$profile = Invoke-RestMethod -Uri "https://api.github.com/users/$User" -Headers $headers

Write-Verbose 'Fetching repositories'
$repos = Invoke-RestMethod -Uri "https://api.github.com/users/$User/repos?per_page=100&sort=updated" -Headers $headers

# Forks and archives are not Chris's own work, so they are excluded from totals.
$own   = @($repos | Where-Object { -not $_.fork -and -not $_.archived })
$stars = ($own | Measure-Object -Property stargazers_count -Sum).Sum
$forks = ($own | Measure-Object -Property forks_count -Sum).Sum

$top = $own |
    Sort-Object -Property @{ Expression = 'stargazers_count'; Descending = $true },
                          @{ Expression = 'pushed_at';        Descending = $true } |
    Select-Object -First 5 |
    ForEach-Object {
        [pscustomobject]@{
            name  = $_.name
            stars = [int] $_.stargazers_count
            url   = $_.html_url
        }
    }

$snapshot = [ordered]@{
    updated = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')
    user    = [ordered]@{
        login       = $profile.login
        publicRepos = [int] $profile.public_repos
        followers   = [int] $profile.followers
    }
    totals  = [ordered]@{
        stars = [int] ($stars ?? 0)
        forks = [int] ($forks ?? 0)
    }
    top     = @($top)
}

$json = $snapshot | ConvertTo-Json -Depth 5

$content = @"
/* Generated file — do not edit by hand.
   Refreshed by scripts/update-github-stats.ps1 from the daily GitHub Action.
   This snapshot is what the page reads, so visitors never call the GitHub API. */
window.GH_STATS = $json;
"@

$dir = Split-Path -Parent $OutFile
if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }

# Only rewrite the snapshot when the numbers change. Otherwise every daily run
# would commit a new "updated" timestamp and rebuild GitHub Pages for nothing.
$existing = $null
if (Test-Path -LiteralPath $OutFile) {
    $raw = Get-Content -LiteralPath $OutFile -Raw
    $match = [regex]::Match($raw, 'window\.GH_STATS\s*=\s*(?<json>\{.*\});', [System.Text.RegularExpressions.RegexOptions]::Singleline)
    if ($match.Success) {
        $existing = $match.Groups['json'].Value | ConvertFrom-Json
    }
}

$changed = $true
if ($existing) {
    $oldTop = (@($existing.top) | ForEach-Object { '{0}|{1}|{2}' -f $_.name, $_.stars, $_.url }) -join "`n"
    $newTop = (@($snapshot.top) | ForEach-Object { '{0}|{1}|{2}' -f $_.name, $_.stars, $_.url }) -join "`n"
    $changed =
        $existing.user.publicRepos -ne $snapshot.user.publicRepos -or
        $existing.user.followers   -ne $snapshot.user.followers -or
        $existing.totals.stars     -ne $snapshot.totals.stars -or
        $existing.totals.forks     -ne $snapshot.totals.forks -or
        $oldTop -ne $newTop
}

if ($changed) {
    Set-Content -Path $OutFile -Value $content -Encoding utf8NoBOM
} else {
    Write-Verbose "Snapshot unchanged; leaving $OutFile untouched."
}

# Keep the pre-JavaScript fallback values in index.html in step with the snapshot.
$htmlFile = Join-Path (Split-Path -Parent $PSScriptRoot) 'index.html'
if (Test-Path -LiteralPath $htmlFile) {
    $html = Get-Content -LiteralPath $htmlFile -Raw
    $before = $html
    $html = [regex]::Replace($html, '(<dd data-gh="repos">)\d+(</dd>)', ('${1}' + $snapshot.user.publicRepos + '${2}'))
    $html = [regex]::Replace($html, '(<dd data-gh="stars">)\d+(</dd>)', ('${1}' + $snapshot.totals.stars + '${2}'))
    $html = [regex]::Replace($html, '(<dd data-gh="forks">)\d+(</dd>)', ('${1}' + $snapshot.totals.forks + '${2}'))
    $html = [regex]::Replace($html, '(<dd data-gh="followers">)\d+(</dd>)', ('${1}' + $snapshot.user.followers + '${2}'))
    $note = "$($snapshot.user.publicRepos) public repositories, mostly PowerShell and mostly built to solve one specific annoyance."
    $html = [regex]::Replace($html, '(<p class="sec-note" id="gh-note-count">)[^<]*(</p>)', ('${1}' + $note + '${2}'))
    if ($html -ne $before) {
        [System.IO.File]::WriteAllText($htmlFile, $html, [System.Text.UTF8Encoding]::new($false))
        Write-Verbose "Updated fallback values in $htmlFile"
    }
}

if ($changed) {
    Write-Host ("Wrote {0}: {1} repos, {2} stars, {3} followers" -f $OutFile, $snapshot.user.publicRepos, $snapshot.totals.stars, $snapshot.user.followers)
} else {
    Write-Host ("No change: {0} repos, {1} stars, {2} followers" -f $snapshot.user.publicRepos, $snapshot.totals.stars, $snapshot.user.followers)
}
