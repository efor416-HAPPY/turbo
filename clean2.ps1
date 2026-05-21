$c = Get-Content -Raw -Path 'C:\Users\Owner\Desktop\tubo\step170.json' -Encoding UTF8
# Unescape the literal double-escaped characters
$c = $c -replace '\\n', "`n"
$c = $c -replace '\\t', "`t"
$c = $c -replace '\\"', '"'
$c = $c -replace '\\\\', '\'

# Remove leading and trailing quote if present
$c = $c.Trim()
if ($c.StartsWith('"') -and $c.EndsWith('"')) {
    $c = $c.Substring(1, $c.Length - 2)
}

[System.IO.File]::WriteAllText('C:\Users\Owner\Desktop\tubo\step170_clean.js', $c, [System.Text.Encoding]::UTF8)
Write-Output "Successfully cleaned step170.json to step170_clean.js"
