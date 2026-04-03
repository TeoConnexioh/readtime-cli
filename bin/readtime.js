#!/usr/bin/env node

'use strict';

const fs = require('fs');
const path = require('path');
const { analyze } = require('../index.js');

const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  console.log(`
readtime - Estimate reading time for text and markdown files

USAGE
  readtime [options] [file ...]

OPTIONS
  -h, --help     Show this help message
  -w, --wpm N    Words per minute (default: 238)
  -j, --json     Output as JSON
  -s, --short    Short output (time only)

EXAMPLES
  readtime README.md
  readtime article.md post.txt
  readtime --wpm 200 essay.md
  cat file.md | readtime
  readtime --json docs/*.md
`);
  process.exit(0);
}

// Parse options
let wpm = 238;
let jsonOutput = false;
let shortOutput = false;
const files = [];

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--wpm' || args[i] === '-w') {
    wpm = parseInt(args[++i], 10);
    if (isNaN(wpm) || wpm <= 0) {
      console.error('Error: --wpm must be a positive number');
      process.exit(1);
    }
  } else if (args[i] === '--json' || args[i] === '-j') {
    jsonOutput = true;
  } else if (args[i] === '--short' || args[i] === '-s') {
    shortOutput = true;
  } else {
    files.push(args[i]);
  }
}

function readStdin() {
  return new Promise((resolve, reject) => {
    if (process.stdin.isTTY) {
      resolve(null);
      return;
    }
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', chunk => { data += chunk; });
    process.stdin.on('end', () => resolve(data));
    process.stdin.on('error', reject);
  });
}

async function main() {
  const results = [];

  if (files.length === 0) {
    const stdin = await readStdin();
    if (stdin === null) {
      console.error('Error: No files specified. Run readtime --help for usage.');
      process.exit(1);
    }
    const result = analyze(stdin, { wpm, source: '<stdin>' });
    results.push(result);
  } else {
    for (const file of files) {
      if (!fs.existsSync(file)) {
        console.error(`Error: File not found: ${file}`);
        process.exit(1);
      }
      const text = fs.readFileSync(file, 'utf8');
      const result = analyze(text, { wpm, source: path.basename(file) });
      results.push(result);
    }
  }

  if (jsonOutput) {
    if (results.length === 1) {
      console.log(JSON.stringify(results[0], null, 2));
    } else {
      const combined = combineResults(results, wpm);
      console.log(JSON.stringify({ files: results, total: combined }, null, 2));
    }
    return;
  }

  if (results.length === 1) {
    printResult(results[0], shortOutput);
  } else {
    for (const r of results) {
      console.log(`\n${r.source}:`);
      printResult(r, shortOutput, '  ');
    }
    const total = combineResults(results, wpm);
    console.log(`\nTotal:`);
    printResult(total, shortOutput, '  ');
  }
}

function printResult(r, short, indent = '') {
  if (short) {
    console.log(`${indent}${r.readingTime}`);
    return;
  }
  console.log(`${indent}Reading time:  ${r.readingTime}`);
  console.log(`${indent}Words:         ${r.words.toLocaleString()}`);
  console.log(`${indent}Characters:    ${r.characters.toLocaleString()}`);
  console.log(`${indent}Sentences:     ${r.sentences.toLocaleString()}`);
  if (r.paragraphs !== undefined) {
    console.log(`${indent}Paragraphs:    ${r.paragraphs.toLocaleString()}`);
  }
}

function combineResults(results, wpm) {
  const words = results.reduce((s, r) => s + r.words, 0);
  const characters = results.reduce((s, r) => s + r.characters, 0);
  const sentences = results.reduce((s, r) => s + r.sentences, 0);
  const paragraphs = results.reduce((s, r) => s + r.paragraphs, 0);
  const minutes = words / wpm;
  return {
    source: `${results.length} files`,
    words,
    characters,
    sentences,
    paragraphs,
    readingTime: formatTime(minutes),
    minutes,
    wpm,
  };
}

function formatTime(minutes) {
  if (minutes < 1) return 'less than 1 min';
  const m = Math.ceil(minutes);
  if (m === 1) return '1 min';
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  if (rem === 0) return `${h} hr`;
  return `${h} hr ${rem} min`;
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
