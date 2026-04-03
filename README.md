# readtime-cli

Estimate reading time for text and markdown files — from the command line.

```
$ readtime article.md
Reading time:  6 min
Words:         1,432
Characters:    8,201
Sentences:     62
Paragraphs:    18
```

## Install

```sh
npm install -g readtime-cli
```

## Usage

```sh
# Single file
readtime README.md

# Multiple files (with totals)
readtime post.md draft.md notes.txt

# Pipe from stdin
cat article.md | readtime

# Custom reading speed (words per minute)
readtime --wpm 200 essay.md

# Short output (reading time only)
readtime --short README.md

# JSON output
readtime --json article.md
```

## Options

| Flag            | Description                          | Default |
|-----------------|--------------------------------------|---------|
| `-w, --wpm N`   | Words per minute reading speed       | 238     |
| `-j, --json`    | Output as JSON                       |         |
| `-s, --short`   | Short output (reading time only)     |         |
| `-h, --help`    | Show help                            |         |

## JSON output

```json
{
  "source": "article.md",
  "words": 1432,
  "characters": 8201,
  "sentences": 62,
  "paragraphs": 18,
  "minutes": 6.016806722689076,
  "readingTime": "7 min",
  "wpm": 238
}
```

When analyzing multiple files, JSON output includes a `files` array and a `total` object.

## Programmatic API

```js
const { analyze } = require('readtime-cli');

const result = analyze('# Hello\n\nThis is some content.', { wpm: 238 });
console.log(result.readingTime); // "less than 1 min"
console.log(result.words);       // 5
```

### `analyze(text, options)`

- `text` — string content to analyze (markdown or plain text)
- `options.wpm` — words per minute (default: `238`)
- `options.source` — label for the result (default: `"input"`)

Returns:

| Field         | Type   | Description                     |
|---------------|--------|---------------------------------|
| `readingTime` | string | Human-readable reading time     |
| `words`       | number | Word count                      |
| `characters`  | number | Character count (no whitespace) |
| `sentences`   | number | Sentence count                  |
| `paragraphs`  | number | Paragraph count                 |
| `minutes`     | number | Exact reading time in minutes   |
| `wpm`         | number | Words per minute used           |
| `source`      | string | Label for this content          |

## How reading time is calculated

Word count is computed after stripping markdown syntax (code blocks, headers, bold/italic markers, links, HTML tags). Reading speed defaults to **238 wpm**, the median adult silent reading speed per research by Brysbaert (2019).

## License

MIT
