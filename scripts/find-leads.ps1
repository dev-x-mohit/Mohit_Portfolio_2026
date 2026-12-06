<#
.SYNOPSIS
    Fetches live remote/contract/freelance developer & UI/UX leads for @dev-x-mohit
    from Remotive, Working Nomads, We Work Remotely, RemoteOK, and Hacker News.

.EXAMPLE
    powershell -ExecutionPolicy Bypass -File .\scripts\find-leads.ps1
#>

param(
    [int]$LimitPerSource = 8,
    [string]$StackPattern = "Full.?Stack|React|Next|Frontend|TypeScript|Node|AI|UI|UX|SaaS|Web|Developer|Engineer",
    [string]$LocationPattern = "Worldwide|Anywhere|India|APAC|Global|Remote|UK|USA|US|Canada|Australia|^$"
)

$ErrorActionPreference = "SilentlyContinue"
$leads = [System.Collections.Generic.List[PSObject]]::new()

function Add-Lead {
    param($Source, $Title, $Company, $Type, $Location, $Date, $Url)
    $leads.Add([PSCustomObject]@{
        Source   = $Source
        Title    = $Title
        Company  = $Company
        Type     = $Type
        Location = if ([string]::IsNullOrWhiteSpace($Location)) { "Remote / Unspecified" } else { $Location }
        Date     = $Date
        Url      = $Url
    })
}

Write-Host "`nFetching live freelance & remote leads..." -ForegroundColor Cyan

# 1. Remotive (Software Dev)
try {
    $rem = Invoke-RestMethod -Uri "https://remotive.com/api/remote-jobs?category=software-dev&limit=50" -TimeoutSec 15
    $rem.jobs | Where-Object {
        ($_.job_type -match "contract|freelance" -or $_.title -match $StackPattern) -and
        ($_.candidate_required_location -match $LocationPattern)
    } | Select-Object -First $LimitPerSource | ForEach-Object {
        Add-Lead -Source "Remotive" -Title $_.title -Company $_.company_name -Type $_.job_type `
                 -Location $_.candidate_required_location -Date ($_.publication_date.Substring(0, 10)) -Url $_.url
    }
} catch {
    Write-Warning "Remotive fetch failed: $_"
}

# 2. Working Nomads
try {
    $wn = Invoke-RestMethod -Uri "https://www.workingnomads.com/api/exposed_jobs/" -TimeoutSec 15
    $wn | Where-Object {
        $_.category_name -match "Development|Design" -and
        $_.title -match $StackPattern -and
        $_.location -match $LocationPattern
    } | Select-Object -First $LimitPerSource | ForEach-Object {
        Add-Lead -Source "WorkingNomads" -Title $_.title -Company $_.company_name -Type "Remote" `
                 -Location $_.location -Date ($_.pub_date.Substring(0, 10)) -Url $_.url
    }
} catch {
    Write-Warning "Working Nomads fetch failed: $_"
}

# 3. We Work Remotely (Programming RSS)
try {
    $wwr = Invoke-RestMethod -Uri "https://weworkremotely.com/categories/remote-programming-jobs.rss" -TimeoutSec 15
    $wwr | Where-Object {
        $_.title -match $StackPattern -or $_.description -match "contract|freelance"
    } | Select-Object -First $LimitPerSource | ForEach-Object {
        $cleanLink = ($_.link -split '\?')[0]
        Add-Lead -Source "WeWorkRemotely" -Title $_.title -Company "-" -Type "Remote/Contract" `
                 -Location "Remote" -Date $_.pubDate -Url $cleanLink
    }
} catch {
    Write-Warning "We Work Remotely fetch failed: $_"
}

# 4. RemoteOK
try {
    $headers = @{ "User-Agent" = "Mozilla/5.0 (compatible; LeadFinder/1.0)" }
    $rok = Invoke-RestMethod -Uri "https://remoteok.com/api?tag=dev" -Headers $headers -TimeoutSec 15
    $rok | Select-Object -Skip 1 | Where-Object {
        $_.position -match $StackPattern -and $_.location -match $LocationPattern
    } | Select-Object -First $LimitPerSource | ForEach-Object {
        Add-Lead -Source "RemoteOK" -Title $_.position -Company $_.company -Type "Remote" `
                 -Location $_.location -Date ($_.date.Substring(0, 10)) -Url $_.url
    }
} catch {
    Write-Warning "RemoteOK fetch failed: $_"
}

# Display job board leads
if ($leads.Count -eq 0) {
    Write-Host "No matching leads found right now." -ForegroundColor Yellow
} else {
    Write-Host "`nFound $($leads.Count) leads:`n" -ForegroundColor Green
    $i = 1
    foreach ($lead in $leads) {
        Write-Host ("[{0}] ({1}) {2} - {3}" -f $i, $lead.Source, $lead.Title, $lead.Company) -ForegroundColor White
        Write-Host ("    Type: {0} | Location: {1} | Date: {2}" -f $lead.Type, $lead.Location, $lead.Date) -ForegroundColor Gray
        Write-Host ("    URL:  {0}" -f $lead.Url) -ForegroundColor DarkCyan
        $i++
    }
}

# 5. Hacker News Latest Freelancer Thread + Recent SEEKING FREELANCER comments
Write-Host "`n--- Hacker News Freelancer Leads ---" -ForegroundColor Cyan
try {
    $hnStory = Invoke-RestMethod -Uri "https://hn.algolia.com/api/v1/search_by_date?query=Seeking%20freelancer&tags=story&hitsPerPage=1" -TimeoutSec 15
    if ($hnStory.hits.Count -gt 0) {
        $latest = $hnStory.hits[0]
        Write-Host ("Latest Thread: {0} ({1})" -f $latest.title, $latest.created_at.Substring(0, 10)) -ForegroundColor White
        Write-Host ("URL:           https://news.ycombinator.com/item?id={0}`n" -f $latest.objectID) -ForegroundColor DarkCyan
    }

    $hnComments = Invoke-RestMethod -Uri "https://hn.algolia.com/api/v1/search_by_date?query=%22SEEKING%20FREELANCER%22&tags=comment&hitsPerPage=5" -TimeoutSec 15
    foreach ($c in $hnComments.hits) {
        $text = (($c.comment_text -replace '<[^>]+>', ' ' -replace '&amp;', '&' -replace '&quot;', '"' -replace '&#x27;', "'" -replace '&#x2F;', '/') -replace '\s+', ' ').Trim()
        if ($text.Length -gt 200) { $text = $text.Substring(0, 200) + "..." }
        Write-Host ("* [{0}] https://news.ycombinator.com/item?id={1}" -f $c.created_at.Substring(0, 10), $c.objectID) -ForegroundColor DarkCyan
        Write-Host ("  {0}`n" -f $text) -ForegroundColor Gray
    }
} catch {
    Write-Warning "Hacker News fetch failed: $_"
}
