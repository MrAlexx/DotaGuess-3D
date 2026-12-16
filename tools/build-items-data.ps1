$ErrorActionPreference = 'Stop'
Set-Location 'D:\DotaGuess-Workspace\Dota 3.0'
$od = Invoke-RestMethod 'https://api.opendota.com/api/constants/items' -TimeoutSec 30
$valve = Invoke-RestMethod 'https://www.dota2.com/datafeed/itemlist?language=english' -TimeoutSec 30
$odByName = @{}
foreach ($p in $od.PSObject.Properties) { if ($p.Value -and $p.Value.id) { $odByName[[string]$p.Name] = $p.Value } }
$previous = @()
if (Test-Path 'src\data\items.json') { try { $previous = @(Get-Content 'src\data\items.json' -Raw | ConvertFrom-Json).items } catch { $previous = @() } }
$archivePath = 'src\data\items-archive.json'
$archive = @()
if (Test-Path $archivePath) { try { $archive = @(Get-Content $archivePath -Raw | ConvertFrom-Json).items } catch { $archive = @() } }
$items = [System.Collections.Generic.List[object]]::new()
$seen = @{}
foreach ($v in $valve.result.data.itemabilities) {
  if (!$v.name -or !$v.name_english_loc -or !$v.id) { continue }
  $internal = [string]($v.name -replace '^item_', '')
  if (!$internal -or $internal -match '^empty$') { continue }
  $odItem = $odByName[$internal]
  $rawTier = -1
  if ($null -ne $v.neutral_item_tier) { $rawTier = [int]$v.neutral_item_tier }
  $isNeutral = $rawTier -ge 0
  $tier = if ($isNeutral) { $rawTier + 1 } else { $null }
  $category = if ($isNeutral) { 'neutral' } elseif ($odItem -and $odItem.dname) { 'shop' } else { 'special' }
  $shopCategory = if ($odItem -and $odItem.qual) { [string]$odItem.qual } else { $null }
  $image = 'https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/items/' + $internal + '.png'
  if ($odItem -and $odItem.img) { $image = 'https://cdn.cloudflare.steamstatic.com' + (($odItem.img -split '\?')[0]) }
  $components = @()
  if ($odItem -and $odItem.components) { $components = @($odItem.components) }
  $entry = [pscustomobject]@{
    id = [int]$v.id; name = $internal; displayName = [string]$v.name_english_loc
    localizedName = [string]$(if ($v.name_loc) { $v.name_loc } else { $v.name_english_loc })
    image = $image; category = $category; neutralTier = $tier
    shopCategory = $shopCategory; cost = [int]$(if ($odItem -and $odItem.cost) { $odItem.cost } else { 0 })
    components = $components; status = 'active'
  }
  if (!$seen.ContainsKey($internal)) { $items.Add($entry); $seen[$internal] = $true }
}
$currentNames = @{}; foreach ($item in $items) { $currentNames[$item.name] = $true }
$archiveByName = @{}; foreach ($item in $archive) { if ($item.name) { $archiveByName[$item.name] = $item } }
foreach ($old in $previous) {
  if ($old.name -and !$currentNames.ContainsKey([string]$old.name)) {
    $archiveByName[[string]$old.name] = [pscustomobject]@{ id=$old.id; name=$old.name; displayName=$old.displayName; localizedName=$old.localizedName; image=$old.image; category=$old.category; neutralTier=$old.neutralTier; status='archived'; archivedAt=(Get-Date).ToUniversalTime().ToString('o') }
  }
}
$archiveItems = @($archiveByName.Values | Sort-Object name)
$out = [pscustomobject]@{ schemaVersion=2; source='Valve Dota 2 itemlist (canonical), OpenDota constants (optional enrichment)'; generatedAt=(Get-Date).ToUniversalTime().ToString('o'); activeCount=$items.Count; items=@($items | Sort-Object id) }
$out | ConvertTo-Json -Depth 8 | Set-Content -Encoding utf8 'src\data\items.json'
[pscustomobject]@{ schemaVersion=1; generatedAt=(Get-Date).ToUniversalTime().ToString('o'); items=$archiveItems } | ConvertTo-Json -Depth 6 | Set-Content -Encoding utf8 $archivePath
'ITEMS_ACTIVE=' + $items.Count
'NEUTRAL=' + @($items | Where-Object category -eq 'neutral').Count
'NEUTRAL_TIERS=' + (($items | Where-Object category -eq 'neutral' | Group-Object neutralTier | Sort-Object Name | ForEach-Object { $_.Name + ':' + $_.Count }) -join ', ')
'SHOP=' + @($items | Where-Object category -eq 'shop').Count
'SPECIAL=' + @($items | Where-Object category -eq 'special').Count
'ARCHIVED=' + $archiveItems.Count
