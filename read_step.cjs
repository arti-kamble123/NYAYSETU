const fs = require('fs');
const readline = require('readline');
const fileStream = fs.createReadStream(process.env.USERPROFILE + '/.gemini/antigravity/brain/29fc1a45-9d4f-4ab5-b0f1-5534fb03440d/.system_generated/logs/transcript_full.jsonl');
const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

rl.on('line', (line) => {
  if (line.includes('"step_index":571')) {
    const data = JSON.parse(line);
    if (data.tool_calls) {
      fs.writeFileSync('step_571.txt', data.tool_calls[0].args.Replacement || '');
      console.log('Saved step_571.txt, len:', data.tool_calls[0].args.Replacement.length);
    }
  }
  if (line.includes('"step_index":591')) {
    const data = JSON.parse(line);
    if (data.tool_calls) {
      fs.writeFileSync('step_591.txt', data.tool_calls[0].args.Replacement || '');
      console.log('Saved step_591.txt, len:', data.tool_calls[0].args.Replacement.length);
    }
  }
});
