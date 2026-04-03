'use strict';

/**
 * Strip markdown syntax for accurate word counting.
 */
function stripMarkdown(text) {
  return text
    // Remove code blocks
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]+`/g, ' ')
    // Remove images
    .replace(/!\[.*?\]\(.*?\)/g, ' ')
    // Replace links with link text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Remove HTML tags
    .replace(/<[^>]+>/g, ' ')
    // Remove headings markers
    .replace(/^#{1,6}\s+/gm, '')
    // Remove bold/italic
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    // Remove blockquotes
    .replace(/^\s*>\s*/gm, '')
    // Remove horizontal rules
    .replace(/^[-*_]{3,}\s*$/gm, '')
    // Remove list markers
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '');
}

/**
 * Count words in text (split on whitespace).
 */
function countWords(text) {
  return text.trim().split(/\s+/).filter(w => w.length > 0).length;
}

/**
 * Count sentences (ends with . ! ?)
 */
function countSentences(text) {
  const matches = text.match(/[.!?]+(?:[\s\n]|$)/g);
  return matches ? matches.length : (text.trim().length > 0 ? 1 : 0);
}

/**
 * Count paragraphs (separated by blank lines).
 */
function countParagraphs(text) {
  const paras = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);
  return paras.length;
}

/**
 * Format minutes as human-readable string.
 */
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

/**
 * Analyze text and return reading time stats.
 *
 * @param {string} text - The raw text content to analyze
 * @param {object} options
 * @param {number} [options.wpm=238] - Words per minute reading speed
 * @param {string} [options.source] - Label for this content (filename, etc.)
 * @returns {object} Stats including readingTime, words, characters, sentences, paragraphs, minutes
 */
function analyze(text, options = {}) {
  const wpm = options.wpm || 238;
  const source = options.source || 'input';

  const stripped = stripMarkdown(text);
  const words = countWords(stripped);
  const characters = text.replace(/\s/g, '').length;
  const sentences = countSentences(stripped);
  const paragraphs = countParagraphs(text);
  const minutes = words / wpm;

  return {
    source,
    words,
    characters,
    sentences,
    paragraphs,
    minutes,
    readingTime: formatTime(minutes),
    wpm,
  };
}

module.exports = { analyze, stripMarkdown, countWords, countSentences, countParagraphs, formatTime };
