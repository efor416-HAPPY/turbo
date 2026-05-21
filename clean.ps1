$json = Get-Content -Raw -Path 'C:\Users\Owner\Desktop\tubo\step170.json' -Encoding UTF8
# The content is a JSON-encoded string (including surrounding double quotes, possibly escaped quotes and newlines).
# If we wrap it as a JSON array like `["` + $json + `"]` or just decode it, we can parse it.
# Let's see if it starts with a double quote.
$json = $json.Trim()
if (-not $json.StartsWith('"')) {
    $json = '"' + $json + '"'
}
try {
    $decoded = ConvertFrom-Json $json
    [System.IO.File]::WriteAllText('C:\Users\Owner\Desktop\tubo\step170_clean.js', $decoded, [System.Text.Encoding]::UTF8)
    Write-Output "Successfully unescaped step170.json to step170_clean.js"
} catch {
    Write-Error $_.Exception.Message
}
