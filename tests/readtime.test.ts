import assert from 'node:assert/strict';
import test from 'node:test';
import {
  countWords,
  estimateReadingTime,
  formatDuration,
  formatReadingTime,
  validateWpm,
} from '../src/readtime.ts';

test('counts plain prose', () => {
  assert.equal(countWords('One two three.'), 3);
});

test('ignores front matter', () => {
  const markdown = '---\ntitle: Note\ntags: [one, two]\n---\nFour five six';
  assert.equal(countWords(markdown), 3);
});

test('ignores fenced code blocks', () => {
  const markdown = 'Intro words.\n\n```ts\nconst hidden = 1;\n```\n\nOutro words.';
  assert.equal(countWords(markdown), 4);
});

test('ignores html comments and image targets', () => {
  const markdown = 'Keep <!-- hidden words --> this ![alt text](image.png) text.';
  assert.equal(countWords(markdown), 3);
});

test('counts link labels but not destinations', () => {
  assert.equal(countWords('Read [the guide](/guide) now.'), 4);
});

test('empty input is zero', () => {
  const result = estimateReadingTime('', { wpm: 200 });
  assert.equal(result.words, 0);
  assert.equal(result.seconds, 0);
});

test('higher wpm shortens estimate', () => {
  const text = Array.from({ length: 500 }, () => 'word').join(' ');
  const slow = estimateReadingTime(text, { wpm: 200 });
  const fast = estimateReadingTime(text, { wpm: 250 });
  assert.equal(slow.words, 500);
  assert.ok(fast.seconds < slow.seconds);
});

test('validates wpm bounds', () => {
  assert.equal(validateWpm(200), 200);
  assert.throws(() => validateWpm(10), /wpm must be/);
  assert.throws(() => validateWpm(200.5), /wpm must be/);
});

test('formats durations', () => {
  assert.equal(formatDuration(0), '0s');
  assert.equal(formatDuration(59), '59s');
  assert.equal(formatDuration(60), '1m');
  assert.equal(formatDuration(125), '2m 5s');
});

test('formats a sentence', () => {
  assert.equal(
    formatReadingTime({ words: 440, wpm: 220, seconds: 120 }),
    '2m (440 words at 220 wpm)',
  );
});
