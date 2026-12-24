param([Parameter(Mandatory=$true)][string]$Kit)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
function Read-SourceEntry($archive,$name){
 $reader=[IO.StreamReader]::new($archive.GetEntry($name).Open())
 try { $reader.ReadToEnd() } finally { $reader.Dispose() }
}
function Convert-Value($field,$value) {
 $s=[string]$value
 if($field -eq 'Is_Hero'){
   if($s -in 'True','Yes'){return 'Yes'}
   if($s -in 'False','No'){return 'No'}
 }
 if($field -in 'Group_Or_Link','Secondary_Ability' -and $s -eq '-'){return ''}
 return $s
}
function Get-IndexedRecords($records,$key){
 $index=@{}
 foreach($r in $records){
   $id=$r.$key
   if(!$id){throw "Missing $key"}
   if($index.ContainsKey($id)){throw "Duplicate $key $id"}
   $index[$id]=$r
 }
 return $index
}
$zip=[IO.Compression.ZipFile]::OpenRead((Resolve-Path -LiteralPath $Kit).Path)
try {
 $json=Read-SourceEntry $zip 'gwent_cards.json' | ConvertFrom-Json
 $book=[IO.Compression.ZipArchive]::new($zip.GetEntry('witcher3_gwent_complete_cards.xlsx').Open())
 try {
  [xml]$info=Read-SourceEntry $book 'xl/workbook.xml'
  if($info.workbook.sheets.sheet[1].name -ne 'All Cards (Master)'){throw 'Unexpected sheet layout'}
  [xml]$sheet=Read-SourceEntry $book 'xl/worksheets/sheet2.xml'
 } finally {$book.Dispose()}
} finally {$zip.Dispose()}
$rows=$sheet.worksheet.sheetData.row
$fields=@($rows[0].c | ForEach-Object {$_.InnerText})
$master=foreach($row in $rows[1..($rows.Count-1)]){
 if($row.c[0].InnerText.Trim() -match '^TOTALS'){continue}
 if($row.c.Count -ne 16){throw "Missing cell in row $($row.r)"}
 $data=[ordered]@{}
 for($i=0;$i -lt 16;$i++){$data[$fields[$i]]=$row.c[$i].InnerText}
 [pscustomobject]$data
}
$export=Get-Content -LiteralPath "$PSScriptRoot/../reference/catalogue.json" -Raw -Encoding UTF8 | ConvertFrom-Json
$byId=Get-IndexedRecords $master Card_ID
$manifest=Get-IndexedRecords $json card_id
$local=Get-IndexedRecords $export Card_ID
Write-Output "Master $($byId.Count), manifest $($manifest.Count), local $($local.Count). Fields $fields"
$nanCount=0
$issues=foreach($id in $byId.Keys){
 $entry=$manifest[$id]
 if($entry.image_filename -cne "$id.png"){"Filename $id"}
 foreach($field in $fields){
   $key=if($field -eq 'Card_Image_Reference_URL'){'wiki_url'}else{$field.ToLowerInvariant()}
   $expected=Convert-Value $field $byId[$id].$field
   if(!$entry.PSObject.Properties[$key] -or !$local[$id].PSObject.Properties[$field]){"Missing $id $field";continue}
   if($expected -ceq '' -and $field -notin 'Secondary_Ability','Group_Or_Link'){"Blank $id $field"}
   if($field -eq "Primary_Ability" -and $expected -ceq "None" -and $entry.$key -ceq "nan"){$nanCount++}
   elseif((Convert-Value $field $entry.$key) -cne $expected){"JSON $id $field"}
   if((Convert-Value $field $local[$id].$field) -cne $expected){"Local $id $field"}
 }
}
Write-Output "Workbook None represented as manifest nan: $nanCount"
if($issues -or $byId.Count -ne 185 -or $manifest.Count -ne 185 -or $local.Count -ne 185){$issues;throw 'Catalogue audit failed'}
Write-Output '185 IDs, 2960 fields per comparison and all image filenames agree.'
