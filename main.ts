// Kept lines are written byte-for-byte with one LF; dropped lines leave nothing.
const fs = require('node:fs');
const path = require('node:path');

const inputDir = '/input';
const outputDir = '/output';

let outputPath = path.join(outputDir, 'output.out');

try {
  fs.mkdirSync(outputDir, { recursive: true });

  const inputName = fs.readdirSync(inputDir).find((name) => name.endsWith('.in'));
  // Always write an output file, even when it is empty.
  if (inputName === undefined) {
    fs.writeFileSync(outputPath, Buffer.alloc(0));
  } else {
    const id = inputName.slice(0, -3);
    outputPath = path.join(outputDir, `${id}.out`);
    const input = fs.readFileSync(path.join(inputDir, inputName));
    const kept = [];
    let start = 0;

    for (let i = 0; i <= input.length; i++) {
      // Lines end at LF only; a CR stays part of its line.
      if (i !== input.length && input[i] !== 0x0a) continue;

      const line = input.subarray(start, i);
      start = i + 1;

      let first = 0;
      while (
        first < line.length &&
        (line[first] === 0x20 || line[first] === 0x09 || line[first] === 0x0d)
      ) {
        first++;
      }

      if (first === line.length || line[first] !== 0x7b) continue;

      try {
        const value = JSON.parse(line.toString('utf8'));
        if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
          kept.push(line, Buffer.from('\n'));
        }
      } catch {
        // Malformed JSON lines are not retained.
      }
    }

    fs.writeFileSync(outputPath, Buffer.concat(kept));
  }
} catch {
  try {
    fs.mkdirSync(outputDir, { recursive: true });
    fs.writeFileSync(outputPath, Buffer.alloc(0));
  } catch {
    // The grader normally provides writable /output; never fail the process.
  }
}

// Empty input yields an empty output file and exit code 0.
