'use strict';

const { analyze, formatTime, countWords, countSentences } = require('./index.js');

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ ${message}`);
    passed++;
  } else {
    console.error(`  ✗ ${message}`);
    failed++;
  }
}

console.log('\nreadtime-cli tests\n');

// formatTime tests
console.log('formatTime:');
assert(formatTime(0.3) === 'less than 1 min', 'sub-minute');
assert(formatTime(1.0) === '1 min', 'exactly 1 min');
assert(formatTime(1.5) === '2 min', 'rounds up');
assert(formatTime(5.2) === '6 min', '6 min');
assert(formatTime(60) === '1 hr', '1 hour');
assert(formatTime(61) === '1 hr 1 min', '1 hr 1 min');
assert(formatTime(90) === '1 hr 30 min', '1 hr 30 min');

// countWords tests
console.log('\ncountWords:');
assert(countWords('hello world') === 2, 'two words');
assert(countWords('  hello   world  ') === 2, 'trims and collapses spaces');
assert(countWords('') === 0, 'empty string');
assert(countWords('one') === 1, 'single word');

// countSentences tests
console.log('\ncountSentences:');
assert(countSentences('Hello world. How are you? Great!') === 3, 'three sentences');
assert(countSentences('No end') >= 1, 'single sentence without punctuation');

// analyze tests
console.log('\nanalyze:');
const simple = analyze('The quick brown fox jumps over the lazy dog.', { wpm: 238 });
assert(simple.words === 9, 'word count');
assert(simple.readingTime === 'less than 1 min', 'short text is sub-minute');
assert(simple.wpm === 238, 'wpm preserved');

const markdown = analyze('# Title\n\nThis is **bold** and *italic* text.\n\nAnother paragraph here.', { wpm: 238 });
assert(markdown.paragraphs === 3, 'three paragraphs (title + 2 body)');
assert(markdown.words > 0, 'markdown words extracted');

const long = analyze('word '.repeat(238), { wpm: 238 });
assert(long.readingTime === '1 min', '238 words = 1 min at 238 wpm');

const long2 = analyze('word '.repeat(476), { wpm: 238 });
assert(long2.readingTime === '2 min', '476 words = 2 min at 238 wpm');

// JSON output structure
console.log('\nanalyze result shape:');
const result = analyze('Test content here.', { wpm: 200, source: 'test.md' });
assert(typeof result.words === 'number', 'words is number');
assert(typeof result.characters === 'number', 'characters is number');
assert(typeof result.sentences === 'number', 'sentences is number');
assert(typeof result.paragraphs === 'number', 'paragraphs is number');
assert(typeof result.minutes === 'number', 'minutes is number');
assert(typeof result.readingTime === 'string', 'readingTime is string');
assert(result.source === 'test.md', 'source preserved');

console.log(`\n${passed} passed, ${failed} failed\n`);
if (failed > 0) process.exit(1);
