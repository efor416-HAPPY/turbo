$logPath = "C:\Users\Owner\.gemini\antigravity\brain\194d4c0b-5d9e-4e7e-acc0-378d5d12b508\.system_generated\logs\transcript.jsonl"
$outputPath = "C:\Users\Owner\Desktop\tubo\step170.json"

if (Test-Path $logPath) {
    $lines = Get-Content -Path $logPath -Encoding UTF8
    foreach ($line in $lines) {
        if ($line.Contains("fallbackCards") -and $line.Contains("ReplacementContent")) {
            try {
                $obj = ConvertFrom-Json $line
                if ($obj.tool_calls) {
                    foreach ($tc in $obj.tool_calls) {
                        if ($tc.name -eq "replace_file_content") {
                            $repContent = $tc.args.ReplacementContent
                            [System.IO.File]::WriteAllText($outputPath, $repContent, [System.Text.Encoding]::UTF8)
                            Write-Output "Successfully wrote to $outputPath"
                            exit 0
                        }
                    }
                }
            } catch {
                Write-Error $_.Exception.Message
            }
        }
    }
    Write-Output "Could not find matching line in transcript.jsonl"
} else {
    Write-Error "Log path not found: $logPath"
}
