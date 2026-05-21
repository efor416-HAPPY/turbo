const fs = require('fs');
const path = require('path');

const logPath = 'C:\\Users\\Owner\\.gemini\\antigravity\\brain\\194d4c0b-5d9e-4e7e-acc0-378d5d12b508\\.system_generated\\logs\\transcript.jsonl';
const outputPath = 'C:\\Users\\Owner\\Desktop\\tubo\\step170.json';

try {
    const content = fs.readFileSync(logPath, 'utf8');
    const lines = content.split('\n');
    for (let line of lines) {
        if (line.includes('fallbackCards') && line.includes('ReplacementContent')) {
            const obj = JSON.parse(line);
            if (obj.tool_calls) {
                for (let tc of obj.tool_calls) {
                    if (tc.name === 'replace_file_content') {
                        const repContent = tc.args.ReplacementContent;
                        fs.writeFileSync(outputPath, repContent, 'utf8');
                        console.log('Successfully wrote to ' + outputPath);
                        process.exit(0);
                    }
                }
            }
        }
    }
    console.log('Could not find fallbackCards line in logs');
} catch (e) {
    console.error('Error: ', e);
}
